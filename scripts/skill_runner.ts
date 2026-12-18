import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
