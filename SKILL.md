---
name: vn-trademark-noip-ip-toolkit
description: Phân nhóm Nice (1-45), tính lệ phí đăng ký nhãn hiệu Cục Sở hữu trí tuệ Việt Nam (NOIP), đánh giá khả năng phân biệt theo Điều 73-74 Luật SHTT và xuất Tờ khai 08-NH chuẩn A4.
---

# Kỹ năng Hỗ trợ Đăng ký Nhãn hiệu Cục SHTT Việt Nam (NOIP)

Sử dụng kỹ năng này khi người dùng cần:
1. Phân loại hàng hóa, dịch vụ theo **Bảng phân loại quốc tế Nice (Nhóm 1 đến 45)** bằng tiếng Việt.
2. Tính **lệ phí nộp đơn, phí công bố, phí tra cứu, phí thẩm định, phụ thu từ sản phẩm/dịch vụ thứ 7 trở đi** và **phí cấp Giấy chứng nhận** tại Cục SHTT theo **Thông tư 263/2016/TT-BTC** (hỗ trợ tùy chọn nộp trực tuyến).
3. Đánh giá **khả năng phân biệt của nhãn hiệu** và kiểm tra rủi ro từ chối tuyệt đối/tương đối theo **Điều 73 và Điều 74 Luật Sở hữu trí tuệ Việt Nam**.
4. Tạo **Tờ khai đăng ký nhãn hiệu Mẫu 08-NH** (theo Nghị định 65/2023/NĐ-CP) định dạng HTML chuẩn in A4.

## Quy trình thực hiện chuẩn

### Bước 1: Chuẩn bị dữ liệu đầu vào
- Kiểm tra xem người dùng đã có tệp JSON hồ sơ nhãn hiệu hay chưa. Nếu chưa, tham khảo cấu trúc mẫu tại `templates/sample-trademark-filing.json` (sử dụng thông tin giả định khi chạy thử nghiệm).
- Xác nhận tên nhãn hiệu, loại nhãn hiệu, màu sắc, mô tả nhãn hiệu, yếu tố không bảo hộ riêng (nếu có) và danh mục hàng hóa/dịch vụ dự kiến.

### Bước 2: Phân nhóm Nice & Dự toán lệ phí
Chạy công cụ Python 3.12 (`scripts/nice_class_fee_engine.py`):
- Tra cứu từ khóa sản phẩm/dịch vụ:
  `python scripts/nice_class_fee_engine.py --keywords "<từ_khóa_1>, <từ_khóa_2>"`
- Tính toàn bộ lệ phí từ tệp JSON:
  `python scripts/nice_class_fee_engine.py --input <duong_dan_json>`
- Thêm cờ `--online` nếu người dùng dự kiến nộp trực tuyến qua Cổng dịch vụ công để tính mức giảm lệ phí theo quy định hiện hành.
- Đối chiếu thêm danh mục đầy đủ trong `references/bang-45-nhom-nice-pho-bien-vn.md` và công thức tại `references/bieu-phi-dang-ky-nhan-hieu-cuc-shtt.md`.

### Bước 3: Đánh giá khả năng phân biệt (Điều 73-74 Luật SHTT)
Chạy công cụ TypeScript trên Node.js 26+ (`scripts/distinctiveness_scorer.ts`):
- `node scripts/distinctiveness_scorer.ts --input <duong_dan_json>`
- Hoặc kiểm tra nhanh:
  `node scripts/distinctiveness_scorer.ts --mark "<tên_nhãn_hiệu>" --compare "<nhãn_đối_chứng_1>,<nhãn_đối_chứng_2>"`
- Giải thích rõ các cảnh báo về yếu tố mô tả, địa danh (Điều 74.2.c, 74.2.đ) hoặc mức độ tương đồng với nhãn hiệu đối chứng (Điều 74.2.e) và đề xuất phương án khai báo yếu tố không bảo hộ riêng hoặc bổ sung yếu tố phân biệt.

### Bước 4: Xuất Tờ khai 08-NH chuẩn A4
Chạy công cụ Node.js (`scripts/form_08nh_exporter.js`):
- `node scripts/form_08nh_exporter.js --input <duong_dan_json> --output <duong_dan_html>`
- Kiểm tra tệp HTML đầu ra đảm bảo đủ thông tin chủ đơn, mẫu nhãn hiệu, danh mục nhóm Nice và bảng kê phí khớp với kết quả ở Bước 2.

## Lưu ý quan trọng
- Kết quả đánh giá khả năng phân biệt mang tính sàng lọc sơ bộ theo quy định pháp luật; trước khi nộp đơn chính thức cần tra cứu đối chứng trên hệ thống dữ liệu của Cục SHTT (WIPO Publish / IPVN).
- Không sử dụng thông tin cá nhân thật trong các ví dụ hoặc tệp mẫu; luôn dùng dữ liệu giả định hợp lệ.
