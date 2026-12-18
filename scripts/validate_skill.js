#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "206",
  "slug": "rtl-warehouse-slotting-pickpack",
  "title": "Sắp xếp vị trí kho (Slotting) và quy trình lấy hàng đóng gói (Pick-Pack)",
  "description": "Tối ưu hóa bố trí mặt bằng kho, gán mã định danh vị trí (Zone-Aisle-Rack-Level-Bin) và thiết kế quy trình lấy hàng (Single/Batch/Wave Picking) kết hợp bàn đóng gói giúp tăng tốc độ xử lý đơn và giảm sai sót.",
  "category": "Bán lẻ, POS, Kho vận & Chuỗi cung ứng",
  "language": "vi",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Bản vẽ mặt bằng kho",
      "detail": "Kích thước kho, chiều cao trần, vị trí cửa nhập/xuất, hệ thống kệ hiện có và tải trọng sàn/kệ."
    },
    {
      "field": "Dữ liệu đơn hàng chi tiết",
      "detail": "Số dòng hàng trung bình trên mỗi đơn (Lines per Order), tần suất xuất của từng SKU trong 3 tháng."
    },
    {
      "field": "Đặc tính vật lý SKU",
      "detail": "Kích thước (DxRxC), trọng lượng, tính chất dễ vỡ, mùi hương, yêu cầu bảo quản đặc biệt."
    },
    {
      "field": "Công cụ vận hành",
      "detail": "Xe đẩy hàng, máy quét mã vạch, máy in vận đơn, phần mềm quản lý kho WMS/POS."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Đánh mã tọa độ vị trí kho chuẩn (Location Addressing)",
      "actions": [
        "Đặt mã tọa độ duy nhất cho từng ô kệ theo cấu trúc chuẩn: [Khu vực]-[Dãy]-[Kệ]-[Tầng]-[Ô] (ví dụ: A-01-03-2-B).",
        "In tem mã vạch vị trí (Location Barcode) dán cố định lên thanh ngang của từng ô kệ để nhân viên quét xác nhận khi cất và lấy hàng."
      ]
    },
    {
      "stepTitle": "Tối ưu sắp xếp vị trí hàng hóa (Slotting Optimization)",
      "actions": [
        "Đưa nhóm hàng bán chạy nhất (Fast-moving - Top 20% SKU chiếm 80% lượt lấy) ra khu vực gần bàn đóng gói nhất (Golden Zone - ngang tầm thắt lưng đến vai).",
        "Xếp hàng nặng, cồng kềnh ở tầng trệt (Level 1); hàng nhẹ, bán chậm ở tầng cao; tách riêng hàng dễ vỡ và hàng có mùi/hóa chất."
      ]
    },
    {
      "stepTitle": "Lựa chọn chiến lược lấy hàng (Picking Strategy)",
      "actions": [
        "Áp dụng Single-order Picking cho đơn lớn nhiều dòng hàng; áp dụng Batch Picking (gom nhiều đơn cùng SKU) hoặc Zone Picking cho đơn TMĐT nhỏ lẻ (1-2 món/đơn).",
        "Tối ưu lộ trình di chuyển (Pick Path) theo hình chữ S hoặc chữ U để nhân viên không phải đi quay đầu lặp lại."
      ]
    },
    {
      "stepTitle": "Chuẩn hóa trạm đóng gói và kiểm tra kép (Pack & Double Check)",
      "actions": [
        "Bố trí bàn đóng gói theo nguyên tắc 1 chiều: vật tư đóng gói (hộp, xốp nổ, băng keo, máy in) nằm trong tầm với tay của nhân viên.",
        "Bắt buộc quét mã vạch từng sản phẩm khi đóng gói (Scan-to-Pack): hệ thống phát tiếng bíp báo lỗi ngay nếu quét sai SKU hoặc dư/thiếu số lượng; quay camera ghi hình quá trình đóng gói."
      ]
    },
    {
      "stepTitle": "Bàn giao vận chuyển và đo lường hiệu suất",
      "actions": [
        "Phân loại gói hàng đã đóng vào các bao tải/lồng riêng theo từng đơn vị vận chuyển (GHN, GHTK, SPX, VTP) và ký biên bản bàn giao.",
        "Theo dõi chỉ số năng suất (đơn/giờ/người) và tỷ lệ sai sót (Pick-Pack Error Rate) hàng tuần để tái sắp xếp (Re-slotting) khi cơ cấu hàng bán chạy thay đổi."
      ]
    }
  ],
  "rules": [
    "Quy tắc Golden Zone: Các SKU có tần suất xuất cao nhất được đặt ở độ cao từ 0.7m đến 1.5m (tính từ mặt sàn) và gần khu vực đóng gói nhất.",
    "Tỷ lệ chính xác soạn đóng (Order Picking Accuracy) = (Tổng số đơn giao đúng đủ / Tổng số đơn đã xuất) * 100%. Mục tiêu chuẩn >= 99.5%.",
    "Năng suất Pick-Pack = Tổng số dòng hàng (Order Lines) hoặc Tổng số đơn xử lý / Tổng số giờ công thực tế."
  ],
  "pitfalls": [
    "Xếp hàng theo nhóm nhà cung cấp hoặc theo màu sắc cho đẹp mắt thay vì xếp theo tần suất bán chạy khiến nhân viên phải đi bộ hàng cây số mỗi ca.",
    "Không dán mã vạch vị trí hoặc cho phép tự do đặt hàng ở bất kỳ ô trống nào mà không cập nhật hệ thống (mất kiểm soát vị trí).",
    "Bỏ qua bước Scan-to-Pack hoặc không lắp camera soi rõ mã vận đơn và sản phẩm tại bàn gói hàng dẫn đến mất bằng chứng khi khiếu nại sàn TMĐT."
  ],
  "checklist": [
    "Sơ đồ mặt bằng kho và bộ quy tắc đánh mã tọa độ vị trí (Zone-Aisle-Rack-Level-Bin).",
    "Bảng phân bổ Slotting danh sách SKU theo tốc độ bán (Velocity) và trọng lượng.",
    "Quy trình SOP Lấy hàng - Kiểm tra - Đóng gói - Bàn giao (Pick-Pack-Ship).",
    "Checklist thiết kế trạm đóng gói chuẩn công thái học kèm bố trí camera đối soát."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
