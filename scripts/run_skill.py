#!/usr/bin/env python3
"""Python runner and input validator for ops-cost-finops-cloud-rightsizing."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "447",
  "slug": "ops-cost-finops-cloud-rightsizing",
  "title": "Tối ưu chi phí hạ tầng Cloud/VPS (FinOps) cắt giảm tài nguyên dư thừa",
  "description": "Rà soát và tối ưu hóa hóa đơn hạ tầng Cloud/VPS theo tư duy FinOps: phát hiện máy chủ nhàn rỗi (Over-provisioned), ổ đĩa/IP/Snapshot mồ côi, giảm chi phí băng thông (Egress) bằng CDN/R2 và cân đối chiến lược lưu trữ dài hạn.",
  "category": "Hạ tầng Cloud, VPS, DevOps & SecOps",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Hóa đơn Cloud chi tiết 1-3 tháng gần nhất",
      "detail": "Phân rã chi phí theo Compute, Storage, Bandwidth/Egress, Managed DB, Load Balancer."
    },
    {
      "field": "Dữ liệu sử dụng tài nguyên (14-30 ngày)",
      "detail": "Mức sử dụng CPU/RAM đỉnh (peak) và trung bình của từng VPS/VM."
    },
    {
      "field": "Danh sách môi trường & dịch vụ",
      "detail": "Phân loại rõ Production, Staging, Dev, Test và các dự án đã ngừng hoạt động."
    },
    {
      "field": "Ngân sách & Mức độ sẵn sàng (SLA)",
      "detail": "Mức chi phí mục tiêu và những hệ thống tuyệt đối không được ảnh hưởng hiệu năng."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Kiểm kê hóa đơn và gắn nhãn (Tagging) theo dự án/môi trường",
      "actions": [
        "Phân loại toàn bộ tài nguyên đang tính tiền theo từng dự án và môi trường (Prod/Staging/Dev) để tìm ra hạng mục chiếm 80% chi phí.",
        "Liệt kê tất cả tài nguyên không có chủ sở hữu hoặc thuộc về dự án đã kết thúc."
      ]
    },
    {
      "stepTitle": "Dọn dẹp tài nguyên mồ côi (Zombie Resources)",
      "actions": [
        "Tìm và xóa các ổ đĩa (Unattached Volumes/EBS) không còn gắn vào máy chủ nào, địa chỉ IP tĩnh (Elastic IP) không sử dụng và các Load Balancer rỗng.",
        "Rà soát các bản Snapshot/AMI/Backup thủ công cũ từ nhiều năm trước và thiết lập chính sách xóa tự động theo vòng đời."
      ]
    },
    {
      "stepTitle": "Cân chỉnh kích thước (Right-sizing) và lập lịch tắt mở môi trường phụ",
      "actions": [
        "Đối với các VPS có CPU peak < 20% và RAM peak < 40% trong suốt 30 ngày: hạ cấp (downsize) xuống gói phù hợp hơn hoặc gộp nhiều dịch vụ nhẹ chạy chung Docker trên một VPS.",
        "Thiết lập lịch tự động tắt (Auto-stop) các máy chủ Dev/Staging ngoài giờ hành chính và cuối tuần (tiết kiệm ~65% chi phí compute cho môi trường phụ)."
      ]
    },
    {
      "stepTitle": "Cắt giảm chi phí băng thông (Egress) và lưu trữ",
      "actions": [
        "Chuyển lưu trữ và phân phối file tĩnh/ảnh/video từ AWS S3/VPS có phí Egress cao sang Cloudflare R2 (miễn phí Egress) hoặc bật Cloudflare CDN cache tối đa cho tài nguyên tĩnh.",
        "Chuyển dữ liệu log/backup ít truy cập sang tầng lưu trữ lạnh (Glacier / Infrequent Access) và bật nén dữ liệu trước khi lưu."
      ]
    },
    {
      "stepTitle": "Thiết lập cảnh báo ngân sách (Billing Alerts) và rà soát định kỳ",
      "actions": [
        "Cài đặt Billing Alarm ở các mốc 50%, 80%, 100% ngân sách tháng để phát hiện sớm trường hợp bị tấn công tăng tải hoặc vòng lặp gọi API tốn tiền.",
        "Lập lịch rà soát FinOps hàng quý để duy trì hiệu quả chi phí lâu dài."
      ]
    }
  ],
  "rules": [
    "Công thức tiết kiệm Auto-schedule: Tắt máy chủ Staging/Dev từ 19:00 đến 08:00 và cả Thứ 7, Chủ nhật giảm số giờ chạy từ 730 giờ/tháng xuống còn ~240 giờ/tháng (tiết kiệm ~67%).",
    "Quy tắc Đệm an toàn Right-sizing: Không hạ cấp VPS xuống mức khiến RAM peak vượt quá 75% dung lượng mới để tránh rủi ro OOM khi có tải đột biến.",
    "Luôn kiểm tra kỹ Snapshot trước khi xóa Unattached Volume để tránh mất dữ liệu lịch sử còn cần dùng."
  ],
  "pitfalls": [
    "Xóa nhầm ổ đĩa hoặc máy chủ chưa gắn tag mà không kiểm tra kỹ xem có đang chạy cronjob ngầm hay lưu dữ liệu cũ hay không.",
    "Hạ cấp VPS Production quá sát ngưỡng RAM dẫn đến sập hệ thống khi chạy tác vụ backup hoặc xuất báo cáo cuối tháng.",
    "Quên đặt Billing Alert dẫn đến bị lộ API Key hoặc lỗi code gọi dịch vụ Cloud tạo hóa đơn hàng nghìn USD mới phát hiện."
  ],
  "checklist": [
    "Bảng kiểm kê chi phí Cloud phân theo dịch vụ và môi trường.",
    "Danh sách tài nguyên mồ côi (Unattached Disks, Unused IPs, Old Snapshots) đã dọn dẹp.",
    "Kế hoạch Right-sizing và lịch Auto-stop cho môi trường Dev/Staging kèm số tiền tiết kiệm ước tính.",
    "Cấu hình Billing Alerts đang bật trên tài khoản Cloud."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
