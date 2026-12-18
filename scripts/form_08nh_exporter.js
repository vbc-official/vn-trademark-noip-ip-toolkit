import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const FILING_FEE = 150000;
const PUBLICATION_FEE = 120000;
const SEARCH_BASE = 180000;
const SEARCH_EXTRA = 30000;
const EXAM_BASE = 550000;
const EXAM_EXTRA = 120000;
const MAX_BASE_ITEMS = 6;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatVnd(amount) {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} VND`;
}

function computeFees(groups, onlineDiscount) {
  const filingFee = onlineDiscount ? Math.floor(FILING_FEE / 2) : FILING_FEE;
  const pubFee = PUBLICATION_FEE;
  let totalSearch = 0;
  let totalExam = 0;
  let totalExtraItems = 0;

  for (const grp of groups) {
    const items = Array.isArray(grp.danh_muc) ? grp.danh_muc : [];
    const count = Math.max(1, items.length);
    const extra = Math.max(0, count - MAX_BASE_ITEMS);
    totalExtraItems += extra;
    totalSearch += SEARCH_BASE + extra * SEARCH_EXTRA;
    totalExam += EXAM_BASE + extra * EXAM_EXTRA;
  }

  const totalBaseSearchExam = groups.length * (SEARCH_BASE + EXAM_BASE);
  const totalSurcharge = totalExtraItems * (SEARCH_EXTRA + EXAM_EXTRA);
  const totalFilingStage = filingFee + pubFee + totalSearch + totalExam;

  return {
    filingFee,
    pubFee,
    totalBaseSearchExam,
    totalExtraItems,
    totalSurcharge,
    totalFilingStage,
  };
}

function renderForm08Html(data) {
  const chuDon = data.chu_don || {};
  const daiDien = data.dai_dien_so_huu_cong_nghiep || {};
  const groups = Array.isArray(data.nhom_san_pham_dich_vu) ? data.nhom_san_pham_dich_vu : [];
  const fees = computeFees(groups, Boolean(data.nop_truc_tuyen));

  const classRows = groups
    .map((grp) => {
      const items = Array.isArray(grp.danh_muc) ? grp.danh_muc : [];
      const nhomStr = String(grp.nhom ?? "").padStart(2, "0");
      return `          <tr>
            <td>Nhóm ${escapeHtml(nhomStr)}</td>
            <td>${escapeHtml(items.join("; "))}.</td>
            <td class="num">${items.length}</td>
          </tr>`;
    })
    .join("\n");

  const representativeHtml = daiDien.ten_to_chuc
    ? `<div class="section">
      <div class="section-title">3. Đại diện sở hữu công nghiệp (nếu có)</div>
      <p><strong>Tổ chức đại diện:</strong> ${escapeHtml(daiDien.ten_to_chuc)} (Mã đại diện: ${escapeHtml(daiDien.ma_dai_dien || "N/A")})</p>
      <p><strong>Địa chỉ:</strong> ${escapeHtml(daiDien.dia_chi || "")}</p>
    </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tờ khai 08-NH - ${escapeHtml(data.ten_nhan_hieu || "Nhãn hiệu")}</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Times New Roman", Times, serif;
      font-size: 12pt;
      line-height: 1.4;
      color: #111827;
      background: #f3f4f6;
      margin: 0;
      padding: 20px;
    }
    .page {
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      background: #ffffff;
      padding: 15mm;
      border: 1px solid #d1d5db;
    }
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #111827;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .header-left { font-size: 11pt; font-weight: bold; }
    .header-right { text-align: right; font-size: 10.5pt; }
    h1 { text-align: center; font-size: 15pt; margin: 10px 0 4px; text-transform: uppercase; }
    .subtitle { text-align: center; font-size: 11pt; font-style: italic; margin-bottom: 14px; }
    .section { border: 1px solid #374151; padding: 10px 12px; margin-bottom: 10px; }
    .section-title {
      font-weight: bold;
      text-transform: uppercase;
      font-size: 11pt;
      margin-bottom: 6px;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 3px;
    }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .mark-box {
      border: 1px dashed #6b7280;
      min-height: 110px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 10px;
      font-weight: bold;
      font-size: 14pt;
      color: #0f5c4d;
    }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 11pt; }
    th, td { border: 1px solid #374151; padding: 6px 8px; vertical-align: top; text-align: left; }
    th { background: #f9fafb; }
    .num { text-align: right; }
    .total-row td { font-weight: bold; background: #f3f4f6; }
    .sign-block { margin-top: 18px; display: flex; justify-content: flex-end; }
    .sign-inner { text-align: center; width: 240px; }
    .muted { color: #4b5563; font-size: 10pt; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .page { border: none; margin: 0; padding: 0; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="header-top">
      <div class="header-left">
        CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br />
        Độc lập - Tự do - Hạnh phúc
      </div>
      <div class="header-right">
        <strong>Mẫu số 08-NH</strong><br />
        (Ban hành kèm theo Nghị định 65/2023/NĐ-CP)
      </div>
    </div>

    <h1>TỜ KHAI ĐĂNG KÝ NHÃN HIỆU</h1>
    <div class="subtitle">Kính gửi: CỤC SỞ HỮU TRÍ TUỆ (NOIP) - BỘ KHOA HỌC VÀ CÔNG NGHỆ</div>

    <div class="section">
      <div class="section-title">1. Mẫu nhãn hiệu và Mô tả nhãn hiệu</div>
      <div class="grid-2">
        <div>
          <div class="mark-box">${escapeHtml(data.ten_nhan_hieu || "")}</div>
          <div class="muted" style="margin-top: 4px;">Kích thước khung chuẩn: tối thiểu 15x15 mm, tối đa 80x80 mm</div>
        </div>
        <div>
          <p><strong>Loại nhãn hiệu:</strong> ${escapeHtml(data.loai_nhan_hieu || "Nhãn hiệu thông thường")}</p>
          <p><strong>Màu sắc:</strong> ${escapeHtml(data.mau_sac || "Đen trắng")}</p>
          <p><strong>Mô tả:</strong> ${escapeHtml(data.mo_ta_nhan_hieu || "")}</p>
          <p><strong>Yếu tố không bảo hộ riêng:</strong> ${escapeHtml(data.yeu_to_khong_bao_ho || "Không có")}</p>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">2. Chủ đơn</div>
      <p><strong>Tên đầy đủ:</strong> ${escapeHtml(chuDon.ten_day_du || "")}</p>
      <p><strong>Mã số thuế / ĐKKD:</strong> ${escapeHtml(chuDon.ma_so_thue || "")}</p>
      <p><strong>Địa chỉ:</strong> ${escapeHtml(chuDon.dia_chi || "")}</p>
      <p><strong>Điện thoại:</strong> ${escapeHtml(chuDon.dien_thoai || "")} &nbsp;|&nbsp; <strong>Email:</strong> ${escapeHtml(chuDon.email || "")}</p>
    </div>

    ${representativeHtml}

    <div class="section">
      <div class="section-title">4. Danh mục hàng hóa, dịch vụ mang nhãn hiệu (Phân loại Nice)</div>
      <table>
        <thead>
          <tr>
            <th style="width: 80px;">Nhóm</th>
            <th>Danh mục hàng hóa / dịch vụ</th>
            <th style="width: 75px;" class="num">Số mục</th>
          </tr>
        </thead>
        <tbody>
${classRows}
        </tbody>
      </table>
    </div>

    <div class="section">
      <div class="section-title">5. Bảng kê phí và lệ phí dự kiến (Thông tư 263/2016/TT-BTC)</div>
      <table>
        <thead>
          <tr>
            <th>Khoản mục phí / lệ phí</th>
            <th style="width: 160px;" class="num">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Lệ phí nộp đơn (01 đơn${data.nop_truc_tuyen ? " - trực tuyến" : ""})</td>
            <td class="num">${formatVnd(fees.filingFee)}</td>
          </tr>
          <tr>
            <td>Phí công bố đơn (01 mẫu nhãn hiệu)</td>
            <td class="num">${formatVnd(fees.pubFee)}</td>
          </tr>
          <tr>
            <td>Phí tra cứu và thẩm định (${groups.length} nhóm cơ bản, tối đa 6 mục/nhóm)</td>
            <td class="num">${formatVnd(fees.totalBaseSearchExam)}</td>
          </tr>
          <tr>
            <td>Phụ thu vượt quá 6 sản phẩm/dịch vụ (${fees.totalExtraItems} mục vượt)</td>
            <td class="num">${formatVnd(fees.totalSurcharge)}</td>
          </tr>
          <tr class="total-row">
            <td>TỔNG PHÍ GIAI ĐOẠN NỘP ĐƠN</td>
            <td class="num">${formatVnd(fees.totalFilingStage)}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="sign-block">
      <div class="sign-inner">
        <p class="muted">Ngày ... tháng ... năm 2026</p>
        <p><strong>CHỦ ĐƠN / ĐẠI DIỆN HỢP PHÁP</strong></p>
        <p class="muted" style="margin-top: 42px;">(Ký, ghi rõ họ tên và đóng dấu)</p>
      </div>
    </div>
  </div>
</body>
</html>
`;
}

function parseArgs(argv) {
  const result = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--") && i + 1 < argv.length) {
      result[token.slice(2)] = argv[i + 1];
      i++;
    }
  }
  return result;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    console.error("Lỗi: Cần truyền --input <duong_dan_json> [--output <duong_dan_html>]");
    process.exit(1);
  }
  const inputPath = resolve(args.input);
  const data = JSON.parse(readFileSync(inputPath, "utf-8"));
  const html = renderForm08Html(data);

  if (args.output) {
    const outputPath = resolve(args.output);
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, html, "utf-8");
    console.log(`Đã xuất Tờ khai 08-NH HTML thành công tại: ${outputPath}`);
  } else {
    console.log(html);
  }
}

main();
