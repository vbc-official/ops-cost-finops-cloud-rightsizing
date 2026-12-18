#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="447"
SKILL_SLUG="ops-cost-finops-cloud-rightsizing"
REPO_URL="https://github.com/vbc-official/ops-cost-finops-cloud-rightsizing.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Hóa đơn Cloud chi tiết 1-3 tháng gần nhất" "Phân rã chi phí theo Compute, Storage, Bandwidth/Egress, Managed DB, Load Balancer."
  printf '  - %s: %s\n' "Dữ liệu sử dụng tài nguyên (14-30 ngày)" "Mức sử dụng CPU/RAM đỉnh (peak) và trung bình của từng VPS/VM."
  printf '  - %s: %s\n' "Danh sách môi trường & dịch vụ" "Phân loại rõ Production, Staging, Dev, Test và các dự án đã ngừng hoạt động."
  printf '  - %s: %s\n' "Ngân sách & Mức độ sẵn sàng (SLA)" "Mức chi phí mục tiêu và những hệ thống tuyệt đối không được ảnh hưởng hiệu năng."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Bảng kiểm kê chi phí Cloud phân theo dịch vụ và môi trường."
  printf '%s\n' "2. [ ] Danh sách tài nguyên mồ côi (Unattached Disks, Unused IPs, Old Snapshots) đã dọn dẹp."
  printf '%s\n' "3. [ ] Kế hoạch Right-sizing và lịch Auto-stop cho môi trường Dev/Staging kèm số tiền tiết kiệm ước tính."
  printf '%s\n' "4. [ ] Cấu hình Billing Alerts đang bật trên tài khoản Cloud."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
