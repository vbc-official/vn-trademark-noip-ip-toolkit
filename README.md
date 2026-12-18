# Bộ Công Cụ Đăng Ký Nhãn Hiệu & Cục Sở Hữu Trí Tuệ Việt Nam (NOIP)

Bộ công cụ mã nguồn mở hỗ trợ doanh nghiệp, đại diện sở hữu công nghiệp và trợ lý pháp lý tại Việt Nam chuẩn bị hồ sơ đăng ký nhãn hiệu theo **Luật Sở hữu trí tuệ** và **Nghị định 65/2023/NĐ-CP** (Tờ khai mẫu `08-NH`), đồng thời tính chính xác lệ phí theo **Thông tư 263/2016/TT-BTC**.

## Tính năng chính

1. **Phân nhóm Nice 1-45 & Dự toán lệ phí Cục SHTT (`scripts/nice_class_fee_engine.py`)**:
   - Ánh xạ từ khóa sản phẩm/dịch vụ tiếng Việt sang 45 nhóm theo Bảng phân loại quốc tế Nice.
   - Tính chi tiết lệ phí nộp đơn (`150.000 VND`), phí công bố (`120.000 VND`), phí tra cứu (`180.000 VND/nhóm`), phí thẩm định (`550.000 VND/nhóm`), phụ thu từ sản phẩm/dịch vụ thứ 7 trở đi (`30.000 VND + 120.000 VND = 150.000 VND/mục`) và lệ phí giai đoạn cấp Giấy chứng nhận.
   - Hỗ trợ tùy chọn `--online` để ước tính mức giảm lệ phí nộp trực tuyến.
2. **Đánh giá khả năng phân biệt nhãn hiệu (`scripts/distinctiveness_scorer.ts`)**:
   - Chạy trực tiếp trên Node.js 26+ (ESM type-stripping, không cần bước biên dịch).
   - Rà soát rủi ro từ chối tuyệt đối theo Điều 73 và Điều 74.2.a-đ Luật SHTT (dấu hiệu mô tả, địa danh, ký tự đơn giản, dấu hiệu loại trừ bảo hộ).
   - Đối chiếu rủi ro tương đồng với nhãn hiệu đối chứng theo Điều 74.2.e-h Luật SHTT.
3. **Xuất Tờ khai 08-NH chuẩn A4 (`scripts/form_08nh_exporter.js`)**:
   - Tạo bản tóm tắt Tờ khai `08-NH`, mô tả nhãn hiệu, danh mục hàng hóa/dịch vụ và bảng kê lệ phí định dạng HTML chuẩn in A4.

## Cấu trúc thư mục

```text
vn-trademark-noip-ip-toolkit/
├── assets/
│   └── icon.svg
├── references/
│   ├── bang-45-nhom-nice-pho-bien-vn.md
│   └── bieu-phi-dang-ky-nhan-hieu-cuc-shtt.md
├── scripts/
│   ├── distinctiveness_scorer.ts
│   ├── form_08nh_exporter.js
│   ├── Invoke-NoipToolkit.ps1
│   ├── nice_class_fee_engine.py
│   └── run_noip_toolkit.sh
├── skills/
│   └── vn-trademark-noip-ip-toolkit/
│       └── SKILL.md
├── templates/
│   ├── sample-trademark-filing.json
│   └── to-khai-08nh-mau.html
├── .gitattributes
├── .gitignore
├── LICENSE
├── plugin.json
├── README.md
└── SKILL.md
```

## Hướng dẫn sử dụng nhanh

### 1. Phân nhóm Nice và tính lệ phí (Python 3.12+)

```bash
python scripts/nice_class_fee_engine.py --input templates/sample-trademark-filing.json
python scripts/nice_class_fee_engine.py --keywords "kem dưỡng da, bán lẻ mỹ phẩm, phần mềm"
```

### 2. Đánh giá khả năng phân biệt nhãn hiệu (Node.js 26+)

```bash
node scripts/distinctiveness_scorer.ts --input templates/sample-trademark-filing.json
node scripts/distinctiveness_scorer.ts --mark "SENVIET BOTANICA" --compare "SENVIET NATURAL,VIETBOTANIC"
```

### 3. Xuất Tờ khai 08-NH chuẩn A4 (Node.js)

```bash
node scripts/form_08nh_exporter.js --input templates/sample-trademark-filing.json --output out/to-khai-08nh-xuat.html
```

### 4. Chạy trọn bộ quy trình

- Trên Linux / macOS / Git Bash:

```bash
bash scripts/run_noip_toolkit.sh templates/sample-trademark-filing.json out/to-khai-08nh-xuat.html
```

- Trên Windows PowerShell:

```powershell
.\scripts\Invoke-NoipToolkit.ps1 -InputPath .\templates\sample-trademark-filing.json -OutputHtmlPath .\out\to-khai-08nh-xuat.html
```

## Tài liệu tham chiếu pháp lý

- [Bảng 45 nhóm Nice phổ biến (Tiếng Việt)](references/bang-45-nhom-nice-pho-bien-vn.md)
- [Biểu phí đăng ký nhãn hiệu Cục SHTT](references/bieu-phi-dang-ky-nhan-hieu-cuc-shtt.md)
- [Hồ sơ mẫu JSON (dữ liệu giả định VBC)](templates/sample-trademark-filing.json)
- [Mẫu Tờ khai 08-NH HTML chuẩn A4](templates/to-khai-08nh-mau.html)

## Giấy phép

Phát hành theo giấy phép MIT - VBC 2026. Xem chi tiết tại [LICENSE](LICENSE).
