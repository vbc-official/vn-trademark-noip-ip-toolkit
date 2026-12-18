# Biểu Phí và Lệ Phí Đăng Ký Nhãn Hiệu - Cục Sở Hữu Trí Tuệ (NOIP)

Căn cứ biểu mức thu phí, lệ phí sở hữu công nghiệp ban hành kèm theo **Thông tư số 263/2016/TT-BTC** (và lưu ý chính sách giảm lệ phí khi nộp hồ sơ trực tuyến qua Cổng dịch vụ công theo **Thông tư 63/2023/TT-BTC**).

## 1. Giai đoạn Nộp đơn & Thẩm định (Thu ngay khi nộp đơn)

| Khoản mục phí / lệ phí | Mức thu chuẩn (VND) | Ghi chú cách tính |
| :--- | :---: | :--- |
| Lệ phí nộp đơn | 150.000 | Tính trên 01 đơn (không phụ thuộc số nhóm). |
| Phí công bố đơn | 120.000 | Tính trên 01 đơn có 01 mẫu nhãn hiệu. |
| Phí tra cứu phục vụ thẩm định (mỗi nhóm) | 180.000 | Áp dụng cho tối đa 06 sản phẩm/dịch vụ đầu tiên trong mỗi nhóm. |
| Phụ thu tra cứu từ sản phẩm/dịch vụ thứ 7 | 30.000 | Tính trên mỗi sản phẩm/dịch vụ vượt quá 06 trong từng nhóm. |
| Phí thẩm định đơn (mỗi nhóm) | 550.000 | Áp dụng cho tối đa 06 sản phẩm/dịch vụ đầu tiên trong mỗi nhóm. |
| Phụ thu thẩm định từ sản phẩm/dịch vụ thứ 7 | 120.000 | Tính trên mỗi sản phẩm/dịch vụ vượt quá 06 trong từng nhóm. |

### Công thức tính tổng phí giai đoạn nộp đơn

Với một đơn đăng ký gồm $K$ nhóm ($K \ge 1$), và nhóm thứ $i$ có $n_i$ sản phẩm/dịch vụ:

- Số sản phẩm/dịch vụ vượt quá 6 ở nhóm $i$: $e_i = \max(0, n_i - 6)$
- Lệ phí nộp đơn: `150.000` VND (nếu nộp trực tuyến theo diện ưu đãi giảm 50% lệ phí: `75.000` VND)
- Phí công bố đơn: `120.000` VND
- Phí tra cứu và thẩm định cho nhóm $i$:
  - Cơ bản (tối đa 6 sản phẩm/dịch vụ): `180.000 + 550.000 = 730.000` VND/nhóm
  - Phụ thu vượt 6 sản phẩm/dịch vụ: $e_i \times (30.000 + 120.000) = e_i \times 150.000$ VND/sản phẩm-dịch vụ vượt.

**Ví dụ 1 (1 nhóm, 5 sản phẩm/dịch vụ):**
- Lệ phí nộp đơn: 150.000
- Phí công bố đơn: 120.000
- Phí tra cứu (1 nhóm): 180.000
- Phí thẩm định (1 nhóm): 550.000
- **Tổng giai đoạn nộp đơn: 1.000.000 VND**

**Ví dụ 2 (2 nhóm: Nhóm 30 có 8 sản phẩm, Nhóm 43 có 4 dịch vụ):**
- Lệ phí nộp đơn: 150.000
- Phí công bố đơn: 120.000
- Nhóm 30 (8 sản phẩm, vượt 2): `180.000 + 550.000 + 2 * (30.000 + 120.000) = 1.030.000` VND
- Nhóm 43 (4 dịch vụ, không vượt): `180.000 + 550.000 = 730.000` VND
- **Tổng giai đoạn nộp đơn: 2.030.000 VND**

## 2. Giai đoạn Cấp Giấy chứng nhận (Thu khi có Thông báo dự định cấp văn bằng)

| Khoản mục phí / lệ phí | Mức thu chuẩn (VND) | Ghi chú cách tính |
| :--- | :---: | :--- |
| Lệ phí cấp Giấy chứng nhận (nhóm đầu tiên) | 120.000 | Nhóm đầu tiên trong đơn. |
| Lệ phí cấp Giấy chứng nhận (mỗi nhóm tiếp theo) | 100.000 | Áp dụng từ nhóm thứ 2 trở đi. |
| Phí đăng bạ Quyết định cấp văn bằng | 120.000 | Tính trên 01 văn bằng. |
| Phí công bố Quyết định cấp văn bằng | 120.000 | Tính trên 01 văn bằng. |

- Tổng phí cấp bằng cho 1 nhóm: `120.000 + 120.000 + 120.000 = 360.000` VND.
- Mỗi nhóm bổ sung (từ nhóm thứ 2): `+100.000` VND.
- Nếu áp dụng mức giảm 50% lệ phí nộp trực tuyến cho lệ phí cấp Giấy chứng nhận: giảm 50% phần lệ phí cấp (tức 60.000 VND cho nhóm đầu và 50.000 VND cho mỗi nhóm tiếp theo), phí đăng bạ và công bố giữ nguyên.

## 3. Lưu ý thực tế khi kê khai

1. **Tên sản phẩm/dịch vụ chuẩn**: Nên ghi cụ thể từng sản phẩm/dịch vụ theo danh mục Nice tiếng Việt, tránh dùng cụm từ quá chung chung như "tất cả hàng hóa thuộc nhóm..." vì sẽ bị yêu cầu sửa đổi hình thức.
2. **Tối ưu chi phí dưới 6 mục/nhóm**: Mỗi nhóm nên chọn lọc tối đa 6 sản phẩm/dịch vụ cốt lõi nếu muốn tối ưu lệ phí ban đầu; chỉ kê khai thêm khi thực sự kinh doanh để tránh phụ thu 150.000 VND/mục vượt và giảm rủi ro trùng lặp khi thẩm định nội dung.
