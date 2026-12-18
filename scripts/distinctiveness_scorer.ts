import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

interface TrademarkInput {
  ten_nhan_hieu?: string;
  loai_nhan_hieu?: string;
  yeu_to_khong_bao_ho?: string;
  nhom_san_pham_dich_vu?: Array<{
    nhom: number;
    danh_muc?: string[];
  }>;
  nhan_hieu_doi_chung?: string[];
}

interface RiskFinding {
  can_cu: string;
  muc_do: "Thấp" | "Trung bình" | "Cao";
  mo_ta: string;
}

interface ComparisonResult {
  nhan_hieu_doi_chung: string;
  do_tuong_dong_phan_tram: number;
  muc_do_rui_ro: "Thấp" | "Trung bình" | "Cao";
  nhan_xet: string;
}

interface DistinctivenessReport {
  ten_nhan_hieu: string;
  diem_phan_biet: number;
  xep_loai_kha_nang_bao_ho: "Cao" | "Trung bình" | "Thấp (Rủi ro từ chối cao)";
  rui_ro_tuyet_doi: RiskFinding[];
  rui_ro_tuong_doi: ComparisonResult[];
  khuyen_nghi: string[];
}

const DESCRIPTIVE_TERMS: string[] = [
  "chat luong", "tot nhat", "so 1", "nguyen chat", "huu co", "tu nhien",
  "tieu chuan", "chinh hang", "cao cap", "sieu", "gia re", "dac san",
  "truyen thong", "natural", "organic", "pure", "best", "premium",
  "super", "vip", "pro", "shop", "store", "mart", "group", "vn",
  "botanica", "herbal", "eco", "bio", "fresh", "100%",
];

const GEO_TERMS: string[] = [
  "viet nam", "ha noi", "sai gon", "tp hcm", "da nang", "hue",
  "phu quoc", "ben tre", "da lat", "nha trang", "hai phong", "can tho",
  "viet", "saigon", "hanoi",
];

const PROHIBITED_SIGNS: string[] = [
  "quoc ky", "quoc huy", "quoc ca", "co do sao vang", "chu thap do",
  "unicef", "who", "unesco", "iso",
];

function normalizeText(input: string): string {
  return input
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s%]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function similarityPercent(a: string, b: string): number {
  const na = normalizeText(a);
  const nb = normalizeText(b);
  if (!na && !nb) return 100;
  if (!na || !nb) return 0;

  const maxLen = Math.max(na.length, nb.length);
  const charSim = (1 - levenshteinDistance(na, nb) / maxLen) * 100;

  const tokensA = new Set(na.split(" ").filter(Boolean));
  const tokensB = new Set(nb.split(" ").filter(Boolean));
  let intersection = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) intersection++;
  }
  const unionSize = new Set([...tokensA, ...tokensB]).size;
  const tokenSim = unionSize > 0 ? (intersection / unionSize) * 100 : 0;

  return Math.round(charSim * 0.65 + tokenSim * 0.35);
}

function evaluateTrademark(
  markName: string,
  priorMarks: string[],
  disclaimerText = "",
  hasGraphicElement = false
): DistinctivenessReport {
  const normalized = normalizeText(markName);
  const disclaimerNorm = normalizeText(disclaimerText);
  const tokens = normalized.split(" ").filter(Boolean);

  let score = 85;
  const absoluteRisks: RiskFinding[] = [];
  const relativeRisks: ComparisonResult[] = [];
  const recommendations: string[] = [];

  if (hasGraphicElement) {
    score += 8;
  }

  // Kiểm tra Điều 73 Luật SHTT (dấu hiệu không được bảo hộ)
  for (const sign of PROHIBITED_SIGNS) {
    if (normalized.includes(sign)) {
      score -= 45;
      absoluteRisks.push({
        can_cu: "Điều 73.1 - 73.2 Luật SHTT",
        muc_do: "Cao",
        mo_ta: `Nhãn hiệu chứa dấu hiệu trùng hoặc tương tự với biểu tượng/tên tổ chức bị loại trừ bảo hộ ("${sign}").`,
      });
    }
  }

  // Kiểm tra độ ngắn hoặc ký tự đơn giản (Điều 74.2.a)
  const compact = normalized.replace(/\s+/g, "");
  if (compact.length <= 2) {
    score -= 30;
    absoluteRisks.push({
      can_cu: "Điều 74.2.a Luật SHTT",
      muc_do: "Cao",
      mo_ta: "Nhãn hiệu chỉ gồm 1-2 ký tự hoặc hình khối đơn giản, rất dễ bị từ chối nếu không có cách điệu đồ họa mạnh.",
    });
  }

  // Kiểm tra yếu tố mô tả (Điều 74.2.c)
  const matchedDescriptive = DESCRIPTIVE_TERMS.filter((term) => normalized.includes(term));
  if (matchedDescriptive.length > 0) {
    const allDisclaimed = matchedDescriptive.every((term) => disclaimerNorm.includes(term));
    const penalty = allDisclaimed ? 8 : Math.min(35, matchedDescriptive.length * 14);
    score -= penalty;
    absoluteRisks.push({
      can_cu: "Điều 74.2.c Luật SHTT",
      muc_do: allDisclaimed ? "Thấp" : "Trung bình",
      mo_ta: allDisclaimed
        ? `Chứa yếu tố mô tả (${matchedDescriptive.join(", ")}) nhưng đã được ghi nhận loại trừ bảo hộ riêng.`
        : `Chứa thành phần có tính mô tả trực tiếp hoặc ca ngợi chất lượng (${matchedDescriptive.join(", ")}).`,
    });
    if (!allDisclaimed) {
      recommendations.push(
        `Nên khai báo rõ yếu tố không bảo hộ riêng đối với: ${matchedDescriptive.join(", ")} hoặc bổ sung từ ngữ/biểu tượng có tính phân biệt cao hơn.`
      );
    }
  }

  // Kiểm tra địa danh (Điều 74.2.đ)
  const matchedGeo = GEO_TERMS.filter((geo) => normalized.includes(geo));
  if (matchedGeo.length > 0) {
    const penalty = tokens.length <= 2 ? 22 : 10;
    score -= penalty;
    absoluteRisks.push({
      can_cu: "Điều 74.2.đ Luật SHTT",
      muc_do: tokens.length <= 2 ? "Cao" : "Trung bình",
      mo_ta: `Nhãn hiệu chứa dấu hiệu chỉ nguồn gốc địa lý ("${matchedGeo.join(", ")}").`,
    });
    recommendations.push("Địa danh thường không được bảo hộ độc quyền; cần đảm bảo phần chữ chính hoặc logo tạo ấn tượng tổng thể riêng biệt.");
  }

  // Kiểm tra đối chứng tương tự (Điều 74.2.e - 74.2.h)
  for (const prior of priorMarks) {
    const sim = similarityPercent(markName, prior);
    let riskLevel: "Thấp" | "Trung bình" | "Cao" = "Thấp";
    let note = "Mức độ tương đồng thấp, ít khả năng gây nhầm lẫn.";
    if (sim >= 75) {
      riskLevel = "Cao";
      note = "Tương đồng cao về cấu trúc chữ/ngữ âm; nguy cơ bị từ chối theo Điều 74.2.e Luật SHTT.";
      score -= 28;
    } else if (sim >= 55) {
      riskLevel = "Trung bình";
      note = "Có điểm tương đồng đáng kể; cần xem xét kỹ phạm vi nhóm hàng hóa/dịch vụ trùng hoặc tương tự.";
      score -= 12;
    }
    relativeRisks.push({
      nhan_hieu_doi_chung: prior,
      do_tuong_dong_phan_tram: sim,
      muc_do_rui_ro: riskLevel,
      nhan_xet: note,
    });
  }

  score = Math.max(0, Math.min(100, score));

  let rating: DistinctivenessReport["xep_loai_kha_nang_bao_ho"] = "Cao";
  if (score < 50) {
    rating = "Thấp (Rủi ro từ chối cao)";
  } else if (score < 75) {
    rating = "Trung bình";
  }

  if (recommendations.length === 0) {
    recommendations.push("Nhãn hiệu có cấu trúc phân biệt tốt; nên tiến hành tra cứu chuyên sâu trên thư viện IPVN trước khi nộp Tờ khai 08-NH.");
  }

  return {
    ten_nhan_hieu: markName,
    diem_phan_biet: score,
    xep_loai_kha_nang_bao_ho: rating,
    rui_ro_tuyet_doi: absoluteRisks,
    rui_ro_tuong_doi: relativeRisks,
    khuyen_nghi: recommendations,
  };
}

function parseCliArgs(argv: string[]): Record<string, string | boolean> {
  const args: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--json") {
      args.json = true;
    } else if (token.startsWith("--") && i + 1 < argv.length) {
      args[token.slice(2)] = argv[i + 1];
      i++;
    }
  }
  return args;
}

function printHumanReport(report: DistinctivenessReport): void {
  console.log("=== ĐÁNH GIÁ KHẢ NĂNG PHÂN BIỆT NHÃN HIỆU (ĐIỀU 73-74 LUẬT SHTT) ===");
  console.log(`Nhãn hiệu: ${report.ten_nhan_hieu}`);
  console.log(`Điểm phân biệt: ${report.diem_phan_biet}/100 -> Xếp loại: ${report.xep_loai_kha_nang_bao_ho}`);

  console.log("\n[1] Kiểm tra điều kiện bảo hộ tuyệt đối (Điều 73 & 74.2.a-đ):");
  if (report.rui_ro_tuyet_doi.length === 0) {
    console.log("  - Không phát hiện dấu hiệu vi phạm điều kiện bảo hộ tuyệt đối rõ ràng.");
  } else {
    for (const r of report.rui_ro_tuyet_doi) {
      console.log(`  - [${r.muc_do}] (${r.can_cu}): ${r.mo_ta}`);
    }
  }

  console.log("\n[2] Đối chiếu nhãn hiệu tương tự (Điều 74.2.e-h):");
  if (report.rui_ro_tuong_doi.length === 0) {
    console.log("  - Không có nhãn hiệu đối chứng được cung cấp.");
  } else {
    for (const c of report.rui_ro_tuong_doi) {
      console.log(`  - Đối chứng "${c.nhan_hieu_doi_chung}": Tương đồng ${c.do_tuong_dong_phan_tram}% | Rủi ro: ${c.muc_do_rui_ro} -> ${c.nhan_xet}`);
    }
  }

  console.log("\n[3] Khuyến nghị:");
  for (const rec of report.khuyen_nghi) {
    console.log(`  - ${rec}`);
  }
}

function main(): void {
  const args = parseCliArgs(process.argv.slice(2));
  let markName = typeof args.mark === "string" ? args.mark : "";
  let priorMarks: string[] = typeof args.compare === "string"
    ? args.compare.split(",").map((s) => s.trim()).filter(Boolean)
    : [];
  let disclaimer = "";
  let hasGraphic = false;

  if (typeof args.input === "string") {
    const filePath = resolve(args.input);
    const raw = readFileSync(filePath, "utf-8");
    const data = JSON.parse(raw) as TrademarkInput;
    markName = markName || data.ten_nhan_hieu || "";
    if (priorMarks.length === 0 && Array.isArray(data.nhan_hieu_doi_chung)) {
      priorMarks = data.nhan_hieu_doi_chung;
    }
    disclaimer = data.yeu_to_khong_bao_ho || "";
    hasGraphic = (data.loai_nhan_hieu || "").toLowerCase().includes("hình");
  }

  if (!markName) {
    const selfPath = fileURLToPath(import.meta.url);
    console.error(`Lỗi: Cần truyền --input <file.json> hoặc --mark "<ten_nhan_hieu>". Script: ${selfPath}`);
    process.exit(1);
  }

  const report = evaluateTrademark(markName, priorMarks, disclaimer, hasGraphic);
  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printHumanReport(report);
  }
}

main();
