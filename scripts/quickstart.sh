#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="206"
SKILL_SLUG="rtl-warehouse-slotting-pickpack"
REPO_URL="https://github.com/vbc-official/rtl-warehouse-slotting-pickpack.git"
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
  printf '  - %s: %s\n' "Bản vẽ mặt bằng kho" "Kích thước kho, chiều cao trần, vị trí cửa nhập/xuất, hệ thống kệ hiện có và tải trọng sàn/kệ."
  printf '  - %s: %s\n' "Dữ liệu đơn hàng chi tiết" "Số dòng hàng trung bình trên mỗi đơn (Lines per Order), tần suất xuất của từng SKU trong 3 tháng."
  printf '  - %s: %s\n' "Đặc tính vật lý SKU" "Kích thước (DxRxC), trọng lượng, tính chất dễ vỡ, mùi hương, yêu cầu bảo quản đặc biệt."
  printf '  - %s: %s\n' "Công cụ vận hành" "Xe đẩy hàng, máy quét mã vạch, máy in vận đơn, phần mềm quản lý kho WMS/POS."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Sơ đồ mặt bằng kho và bộ quy tắc đánh mã tọa độ vị trí (Zone-Aisle-Rack-Level-Bin)."
  printf '%s\n' "2. [ ] Bảng phân bổ Slotting danh sách SKU theo tốc độ bán (Velocity) và trọng lượng."
  printf '%s\n' "3. [ ] Quy trình SOP Lấy hàng - Kiểm tra - Đóng gói - Bàn giao (Pick-Pack-Ship)."
  printf '%s\n' "4. [ ] Checklist thiết kế trạm đóng gói chuẩn công thái học kèm bố trí camera đối soát."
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
