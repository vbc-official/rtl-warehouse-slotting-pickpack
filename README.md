# Sắp xếp vị trí kho (Slotting) và quy trình lấy hàng đóng gói (Pick-Pack)

> **Nhóm chuyên môn:** Bán lẻ, POS, Kho vận & Chuỗi cung ứng | **Kho độc lập:** `vbc-official/rtl-warehouse-slotting-pickpack` | **Giấy phép:** MIT

Tối ưu hóa bố trí mặt bằng kho, gán mã định danh vị trí (Zone-Aisle-Rack-Level-Bin) và thiết kế quy trình lấy hàng (Single/Batch/Wave Picking) kết hợp bàn đóng gói giúp tăng tốc độ xử lý đơn và giảm sai sót.

---

## 1. Chức năng cốt lõi của Skill

Skill này giúp AI Agent và người dùng thực hiện trọn vẹn nghiệp vụ **Sắp xếp vị trí kho (Slotting) và quy trình lấy hàng đóng gói (Pick-Pack)** theo quy trình chuẩn hóa:
1. **Kiểm tra & thu thập đủ đầu vào bắt buộc:** Tự động rà soát 4 trường dữ liệu đầu vào trước khi xử lý.
2. **Thực thi theo quy trình 5 bước chuẩn:** Dẫn dắt từng bước từ phân tích điều kiện, áp dụng căn cứ pháp lý đến hoàn thiện hồ sơ/kết quả đầu ra.
3. **Kiểm soát rủi ro & nghiệm thu:** Áp dụng các quy tắc kiểm soát bắt buộc, cảnh báo lỗi thường gặp và xuất checklist nghiệm thu 4 điểm.

## 2. Khi nào kích hoạt & Câu lệnh gọi mẫu

- Nhân viên kho mất quá nhiều thời gian đi bộ tìm hàng, tốc độ đóng gói chậm vào giờ cao điểm hoặc ngày sale.
- Tỷ lệ giao nhầm hàng, thiếu hàng, sai biến thể (Pick Error) cao khiến khách khiếu nại và tốn chi phí đổi trả.
- Kho chật chội, lối đi bị tắc nghẽn do hàng bán chạy và hàng nặng sắp xếp chưa khoa học.

**Ví dụ câu lệnh gọi AI Agent (Prompt mẫu):**
- *"Áp dụng skill `rtl-warehouse-slotting-pickpack` để thực hiện: Sắp xếp vị trí kho (Slotting) và quy trình lấy hàng đóng gói (Pick-Pack)."*
- *"Kiểm tra dữ liệu đầu vào và lập checklist nghiệm thu cho nghiệp vụ Sắp xếp vị trí kho (Slotting) và quy trình lấy hàng đóng gói (Pick-Pack)."*
- *"Hướng dẫn chi tiết từng bước và cảnh báo lỗi thường gặp khi làm Sắp xếp vị trí kho (Slotting) và quy trình lấy hàng đóng gói (Pick-Pack)."*

## 3. Căn cứ pháp lý & Chuẩn nghiệp vụ

- Nguyên tắc công thái học (Ergonomics) và An toàn lao động trong kho vận (TCVN về xếp dỡ, lưu trữ hàng hóa trên giá kệ).
- Phương pháp phân tích tần suất lấy hàng (Pick Frequency / Velocity Slotting) và phân tích đơn hàng cộng hưởng (Order Affinity).
- Mô hình Lean Warehousing loại bỏ 7 lãng phí trong kho (di chuyển thừa, chờ đợi, thao tác thừa, sai sót đóng gói).

## 4. Dữ liệu đầu vào cần chuẩn bị

| Trường dữ liệu | Mô tả & Yêu cầu cụ thể |
| :--- | :--- |
| **Bản vẽ mặt bằng kho** | Kích thước kho, chiều cao trần, vị trí cửa nhập/xuất, hệ thống kệ hiện có và tải trọng sàn/kệ. |
| **Dữ liệu đơn hàng chi tiết** | Số dòng hàng trung bình trên mỗi đơn (Lines per Order), tần suất xuất của từng SKU trong 3 tháng. |
| **Đặc tính vật lý SKU** | Kích thước (DxRxC), trọng lượng, tính chất dễ vỡ, mùi hương, yêu cầu bảo quản đặc biệt. |
| **Công cụ vận hành** | Xe đẩy hàng, máy quét mã vạch, máy in vận đơn, phần mềm quản lý kho WMS/POS. |

**Mẫu JSON đầu vào (`input.json`):**
```json
{
  "Bản vẽ mặt bằng kho": "<Kích thước kho, chiều cao trần, vị trí cửa nhập/>",
  "Dữ liệu đơn hàng chi tiết": "<Số dòng hàng trung bình trên mỗi đơn (Lines per >",
  "Đặc tính vật lý SKU": "<Kích thước (DxRxC), trọng lượng, tính chất dễ vỡ>",
  "Công cụ vận hành": "<Xe đẩy hàng, máy quét mã vạch, máy in vận đơn, p>"
}
```

## 5. Quy trình thực hiện chi tiết từng bước

### Bước 1: Đánh mã tọa độ vị trí kho chuẩn (Location Addressing)
  - Đặt mã tọa độ duy nhất cho từng ô kệ theo cấu trúc chuẩn: [Khu vực]-[Dãy]-[Kệ]-[Tầng]-[Ô] (ví dụ: A-01-03-2-B).
  - In tem mã vạch vị trí (Location Barcode) dán cố định lên thanh ngang của từng ô kệ để nhân viên quét xác nhận khi cất và lấy hàng.

### Bước 2: Tối ưu sắp xếp vị trí hàng hóa (Slotting Optimization)
  - Đưa nhóm hàng bán chạy nhất (Fast-moving - Top 20% SKU chiếm 80% lượt lấy) ra khu vực gần bàn đóng gói nhất (Golden Zone - ngang tầm thắt lưng đến vai).
  - Xếp hàng nặng, cồng kềnh ở tầng trệt (Level 1); hàng nhẹ, bán chậm ở tầng cao; tách riêng hàng dễ vỡ và hàng có mùi/hóa chất.

### Bước 3: Lựa chọn chiến lược lấy hàng (Picking Strategy)
  - Áp dụng Single-order Picking cho đơn lớn nhiều dòng hàng; áp dụng Batch Picking (gom nhiều đơn cùng SKU) hoặc Zone Picking cho đơn TMĐT nhỏ lẻ (1-2 món/đơn).
  - Tối ưu lộ trình di chuyển (Pick Path) theo hình chữ S hoặc chữ U để nhân viên không phải đi quay đầu lặp lại.

### Bước 4: Chuẩn hóa trạm đóng gói và kiểm tra kép (Pack & Double Check)
  - Bố trí bàn đóng gói theo nguyên tắc 1 chiều: vật tư đóng gói (hộp, xốp nổ, băng keo, máy in) nằm trong tầm với tay của nhân viên.
  - Bắt buộc quét mã vạch từng sản phẩm khi đóng gói (Scan-to-Pack): hệ thống phát tiếng bíp báo lỗi ngay nếu quét sai SKU hoặc dư/thiếu số lượng; quay camera ghi hình quá trình đóng gói.

### Bước 5: Bàn giao vận chuyển và đo lường hiệu suất
  - Phân loại gói hàng đã đóng vào các bao tải/lồng riêng theo từng đơn vị vận chuyển (GHN, GHTK, SPX, VTP) và ký biên bản bàn giao.
  - Theo dõi chỉ số năng suất (đơn/giờ/người) và tỷ lệ sai sót (Pick-Pack Error Rate) hàng tuần để tái sắp xếp (Re-slotting) khi cơ cấu hàng bán chạy thay đổi.

## 6. Công thức, Định mức & Quy tắc kiểm soát

- Quy tắc Golden Zone: Các SKU có tần suất xuất cao nhất được đặt ở độ cao từ 0.7m đến 1.5m (tính từ mặt sàn) và gần khu vực đóng gói nhất.
- Tỷ lệ chính xác soạn đóng (Order Picking Accuracy) = (Tổng số đơn giao đúng đủ / Tổng số đơn đã xuất) * 100%. Mục tiêu chuẩn >= 99.5%.
- Năng suất Pick-Pack = Tổng số dòng hàng (Order Lines) hoặc Tổng số đơn xử lý / Tổng số giờ công thực tế.

## 7. Lỗi thường gặp & Checklist nghiệm thu

### Lỗi thực tế cần tránh
- [!] Xếp hàng theo nhóm nhà cung cấp hoặc theo màu sắc cho đẹp mắt thay vì xếp theo tần suất bán chạy khiến nhân viên phải đi bộ hàng cây số mỗi ca.
- [!] Không dán mã vạch vị trí hoặc cho phép tự do đặt hàng ở bất kỳ ô trống nào mà không cập nhật hệ thống (mất kiểm soát vị trí).
- [!] Bỏ qua bước Scan-to-Pack hoặc không lắp camera soi rõ mã vận đơn và sản phẩm tại bàn gói hàng dẫn đến mất bằng chứng khi khiếu nại sàn TMĐT.

### Checklist đầu ra bắt buộc
- [ ] Sơ đồ mặt bằng kho và bộ quy tắc đánh mã tọa độ vị trí (Zone-Aisle-Rack-Level-Bin).
- [ ] Bảng phân bổ Slotting danh sách SKU theo tốc độ bán (Velocity) và trọng lượng.
- [ ] Quy trình SOP Lấy hàng - Kiểm tra - Đóng gói - Bàn giao (Pick-Pack-Ship).
- [ ] Checklist thiết kế trạm đóng gói chuẩn công thái học kèm bố trí camera đối soát.

## 8. Hướng dẫn Cài đặt & Cấu trúc Kho

### Cài đặt trực tiếp vào dự án / công cụ AI
```bash
git clone https://github.com/vbc-official/rtl-warehouse-slotting-pickpack.git
```

- **Antigravity Plugin:** chép thư mục này vào `%USERPROFILE%\.gemini\config\plugins\rtl-warehouse-slotting-pickpack` (Windows) hoặc `~/.gemini/config/plugins/rtl-warehouse-slotting-pickpack` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** chép `skills/rtl-warehouse-slotting-pickpack/` vào `.agents/skills/rtl-warehouse-slotting-pickpack` hoặc `.claude/skills/rtl-warehouse-slotting-pickpack`.

### Cấu trúc tệp trong Repository
```text
rtl-warehouse-slotting-pickpack/
├── SKILL.md                              # Hướng dẫn chuẩn cho AI Agent (YAML + 6 mục)
├── skills/rtl-warehouse-slotting-pickpack/SKILL.md         # Bản tương thích Plugin/Agents
├── plugin.json                           # Metadata Antigravity Plugin
├── README.md                             # Tài liệu hướng dẫn đầy đủ
└── assets/icon.svg
```

## Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
