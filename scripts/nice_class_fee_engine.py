#!/usr/bin/env python3
"""Công cụ phân nhóm Nice (1-45) và tính lệ phí đăng ký nhãn hiệu Cục SHTT (NOIP)."""

from __future__ import annotations

import argparse
import json
import sys
import unicodedata
from pathlib import Path
from typing import Any

# Biểu phí chuẩn theo Thông tư 263/2016/TT-BTC (đơn vị: VND)
FILING_FEE_PER_APP = 150_000
PUBLICATION_FEE_PER_APP = 120_000
SEARCH_FEE_PER_CLASS = 180_000
SEARCH_SURCHARGE_OVER_6 = 30_000
EXAM_FEE_PER_CLASS = 550_000
EXAM_SURCHARGE_OVER_6 = 120_000

CERT_FEE_FIRST_CLASS = 120_000
CERT_FEE_EXTRA_CLASS = 100_000
CERT_REGISTRATION_FEE = 120_000
CERT_PUBLICATION_FEE = 120_000

MAX_BASE_ITEMS_PER_CLASS = 6

# Danh mục 45 nhóm Nice tiếng Việt kèm từ khóa nhận diện
NICE_CLASSES: dict[int, dict[str, Any]] = {
    1: {
        "ten": "Hóa chất dùng trong công nghiệp, khoa học, nông nghiệp",
        "loai": "Hàng hóa",
        "tu_khoa": ["hoa chat", "phan bon", "chat ket dinh", "nhua tho", "dung moi", "axit"],
    },
    2: {
        "ten": "Sơn, véc ni, sơn mài; chất bảo quản chống gỉ",
        "loai": "Hàng hóa",
        "tu_khoa": ["son nuoc", "son dau", "vec ni", "muc in", "chat tao mau", "chong gi"],
    },
    3: {
        "ten": "Mỹ phẩm, chế phẩm vệ sinh không dùng cho y tế",
        "loai": "Hàng hóa",
        "tu_khoa": [
            "my pham", "kem duong da", "sua rua mat", "son moi", "nuoc hoa",
            "dau goi", "sua tam", "tinh dau", "mat na", "xa phong", "cham soc da",
        ],
    },
    4: {
        "ten": "Dầu và mỡ công nghiệp; chất bôi trơn; nhiên liệu",
        "loai": "Hàng hóa",
        "tu_khoa": ["dau nhot", "xang dau", "nhien lieu", "chat boi tron", "nen", "sap"],
    },
    5: {
        "ten": "Dược phẩm, chế phẩm y tế và thú y; thực phẩm chức năng",
        "loai": "Hàng hóa",
        "tu_khoa": [
            "duoc pham", "thuoc", "thuc pham chuc nang", "bao ve suc khoe",
            "vitamin", "khau trang y te", "sat khuan", "thu y",
        ],
    },
    6: {
        "ten": "Kim loại thường và hợp kim; vật liệu xây dựng bằng kim loại",
        "loai": "Hàng hóa",
        "tu_khoa": ["thep", "nhom", "kim loai", "ong kim loai", "cua kim loai", "khoa kim loai"],
    },
    7: {
        "ten": "Máy, máy công cụ và dụng cụ cơ khí; động cơ",
        "loai": "Hàng hóa",
        "tu_khoa": ["may moc", "may dong goi", "may che bien", "may bom", "dong co", "may cong cu"],
    },
    8: {
        "ten": "Dụng cụ và thiết bị cầm tay (vận hành bằng tay)",
        "loai": "Hàng hóa",
        "tu_khoa": ["dao keo", "co le", "mo let", "dung cu cam tay", "dao cao"],
    },
    9: {
        "ten": "Thiết bị khoa học, điện tử, công nghệ thông tin và phần mềm",
        "loai": "Hàng hóa",
        "tu_khoa": [
            "phan mem", "ung dung di dong", "app", "dien thoai", "may tinh",
            "camera", "pin", "thiet bi dien tu", "the tu", "cam bien",
        ],
    },
    10: {
        "ten": "Thiết bị và dụng cụ y tế, nha khoa, thú y",
        "loai": "Hàng hóa",
        "tu_khoa": ["thiet bi y te", "may do huyet ap", "nha khoa", "phau thuat", "gang tay y te"],
    },
    11: {
        "ten": "Thiết bị chiếu sáng, sưởi ấm, làm lạnh, nấu nướng, lọc nước",
        "loai": "Hàng hóa",
        "tu_khoa": ["den led", "chieu sang", "dieu hoa", "tu lanh", "bep dien", "may loc nuoc", "quat"],
    },
    12: {
        "ten": "Phương tiện giao thông; thiết bị di chuyển",
        "loai": "Hàng hóa",
        "tu_khoa": ["o to", "xe may", "xe dap", "xe dien", "phu tung", "lop xe"],
    },
    13: {
        "ten": "Súng, đạn dược, chất nổ, pháo hoa",
        "loai": "Hàng hóa",
        "tu_khoa": ["phao hoa", "chat no", "dan duoc"],
    },
    14: {
        "ten": "Kim loại quý, đồ trang sức, đồng hồ",
        "loai": "Hàng hóa",
        "tu_khoa": ["trang suc", "vang", "bac", "nhan", "day chuyen", "dong ho", "da quy"],
    },
    15: {
        "ten": "Nhạc cụ",
        "loai": "Hàng hóa",
        "tu_khoa": ["nhac cu", "piano", "guitar", "trong"],
    },
    16: {
        "ten": "Giấy, bìa; ấn phẩm; văn phòng phẩm; bao bì giấy",
        "loai": "Hàng hóa",
        "tu_khoa": ["giay", "sach", "tap chi", "bao bi giay", "hop carton", "but viet", "van phong pham"],
    },
    17: {
        "ten": "Cao su, nhựa bán thành phẩm; vật liệu cách điện, cách nhiệt",
        "loai": "Hàng hóa",
        "tu_khoa": ["cao su", "ong nhua", "mang boc", "cach dien", "cach nhiet", "gioang"],
    },
    18: {
        "ten": "Da và giả da; hành lý, túi xách; ô dù",
        "loai": "Hàng hóa",
        "tu_khoa": ["tui xach", "ba lo", "vi da", "vali", "day lung", "o du"],
    },
    19: {
        "ten": "Vật liệu xây dựng không bằng kim loại",
        "loai": "Hàng hóa",
        "tu_khoa": ["xi mang", "gach op lat", "kinh xay dung", "go xay dung", "ngoi", "da granite"],
    },
    20: {
        "ten": "Đồ nội thất, gương, khung ảnh; sản phẩm bằng gỗ, nhựa",
        "loai": "Hàng hóa",
        "tu_khoa": ["noi that", "ban ghe", "tu quan ao", "giuong", "nem", "ke trung bay"],
    },
    21: {
        "ten": "Đồ gia dụng và dụng cụ nhà bếp; đồ thủy tinh, gốm sứ",
        "loai": "Hàng hóa",
        "tu_khoa": ["do gia dung", "chen bat", "ly thuy tinh", "gom su", "binh giu nhiet", "noi chao"],
    },
    22: {
        "ten": "Dây thừng, lưới, lều bạt, túi vải, sợi dệt thô",
        "loai": "Hàng hóa",
        "tu_khoa": ["day thung", "luoi", "leu bat", "bao tai"],
    },
    23: {
        "ten": "Sợi và chỉ dùng cho ngành dệt",
        "loai": "Hàng hóa",
        "tu_khoa": ["chi may", "soi len", "soi cotton", "chi theu"],
    },
    24: {
        "ten": "Vải và sản phẩm dệt; khăn trải giường, khăn tắm",
        "loai": "Hàng hóa",
        "tu_khoa": ["vai lua", "vai cotton", "chan ga goi", "khan mat", "rem cua", "khan tam"],
    },
    25: {
        "ten": "Quần áo, giày dép, mũ nón",
        "loai": "Hàng hóa",
        "tu_khoa": ["quan ao", "ao so mi", "vay dam", "ao dai", "giay dep", "mu non", "thoi trang"],
    },
    26: {
        "ten": "Ren, thêu, ruy băng; khuy nút, khóa kéo; hoa giả",
        "loai": "Hàng hóa",
        "tu_khoa": ["cuc ao", "khoa keo", "ruy bang", "phu kien toc", "hoa gia"],
    },
    27: {
        "ten": "Thảm, chiếu, giấy dán tường",
        "loai": "Hàng hóa",
        "tu_khoa": ["tham trai san", "tham yoga", "giay dan tuong", "chieu"],
    },
    28: {
        "ten": "Trò chơi, đồ chơi; dụng cụ thể thao",
        "loai": "Hàng hóa",
        "tu_khoa": ["do choi", "bup be", "dung cu the thao", "vot cau long", "bong da", "tap gym"],
    },
    29: {
        "ten": "Thịt, cá, gia cầm; rau củ quả chế biến; sữa và sản phẩm từ sữa",
        "loai": "Hàng hóa",
        "tu_khoa": ["thit", "ca bien", "hai san che bien", "sua tuoi", "sua chua", "pho mai", "dau an", "mut", "hat dieu"],
    },
    30: {
        "ten": "Cà phê, trà, ca cao; gạo, bún, phở; bánh kẹo, gia vị",
        "loai": "Hàng hóa",
        "tu_khoa": ["ca phe", "tra", "tra sua", "gao", "banh keo", "gia vi", "nuoc mam", "tuong ot"],
    },
    31: {
        "ten": "Nông sản, thủy sản tươi sống; hạt giống; thức ăn chăn nuôi",
        "loai": "Hàng hóa",
        "tu_khoa": ["trai cay tuoi", "rau cu tuoi", "hoa tuoi", "hat giong", "thuc an chan nuoi"],
    },
    32: {
        "ten": "Bia; nước khoáng, nước ngọt và đồ uống không cồn; nước ép trái cây",
        "loai": "Hàng hóa",
        "tu_khoa": ["bia", "nuoc khoang", "nuoc ngot", "nuoc ep", "nuoc tang luc", "do uong khong con"],
    },
    33: {
        "ten": "Đồ uống có cồn (trừ bia)",
        "loai": "Hàng hóa",
        "tu_khoa": ["ruou vang", "ruou manh", "ruou gao", "do uong co con"],
    },
    34: {
        "ten": "Thuốc lá; phụ kiện hút thuốc; diêm",
        "loai": "Hàng hóa",
        "tu_khoa": ["thuoc la", "bat lua", "diem"],
    },
    35: {
        "ten": "Quảng cáo; quản lý kinh doanh; dịch vụ bán lẻ, mua bán hàng hóa",
        "loai": "Dịch vụ",
        "tu_khoa": [
            "quang cao", "tiep thi", "marketing", "ban le", "ban buon",
            "thuong mai dien tu", "quan ly kinh doanh", "xuat nhap khau",
        ],
    },
    36: {
        "ten": "Bảo hiểm; tài chính; ngân hàng; bất động sản",
        "loai": "Dịch vụ",
        "tu_khoa": ["bao hiem", "tai chinh", "ngan hang", "bat dong san", "vi dien tu", "thanh toan"],
    },
    37: {
        "ten": "Xây dựng; sửa chữa; dịch vụ lắp đặt",
        "loai": "Dịch vụ",
        "tu_khoa": ["xay dung", "thi cong", "sua chua", "bao tri", "lap dat"],
    },
    38: {
        "ten": "Viễn thông",
        "loai": "Dịch vụ",
        "tu_khoa": ["vien thong", "internet", "truyen du lieu", "phat song"],
    },
    39: {
        "ten": "Vận tải; đóng gói và lưu kho hàng hóa; tổ chức du lịch",
        "loai": "Dịch vụ",
        "tu_khoa": ["van tai", "giao nhan", "chuyen phat nhanh", "kho bai", "du lich", "logistics"],
    },
    40: {
        "ten": "Xử lý vật liệu; gia công, in ấn",
        "loai": "Dịch vụ",
        "tu_khoa": ["in an", "gia cong", "tai che", "xu ly nuoc thai"],
    },
    41: {
        "ten": "Giáo dục; đào tạo; giải trí; hoạt động thể thao và văn hóa",
        "loai": "Dịch vụ",
        "tu_khoa": ["giao duc", "dao tao", "khoa hoc", "giai tri", "su kien", "san xuat phim"],
    },
    42: {
        "ten": "Dịch vụ khoa học và công nghệ; thiết kế và phát triển phần mềm",
        "loai": "Dịch vụ",
        "tu_khoa": ["phat trien phan mem", "thiet ke website", "saas", "tri tue nhan tao", "cong nghe thong tin"],
    },
    43: {
        "ten": "Dịch vụ cung cấp thức ăn và đồ uống; lưu trú tạm thời",
        "loai": "Dịch vụ",
        "tu_khoa": ["nha hang", "quan ca phe", "quan an", "khach san", "homestay", "luu tru"],
    },
    44: {
        "ten": "Dịch vụ y tế; dịch vụ thú y; chăm sóc vệ sinh và sắc đẹp",
        "loai": "Dịch vụ",
        "tu_khoa": ["phong kham", "y te", "nha khoa", "spa", "tham my vien", "cham soc sac dep"],
    },
    45: {
        "ten": "Dịch vụ pháp lý; dịch vụ an ninh; dịch vụ cá nhân và xã hội",
        "loai": "Dịch vụ",
        "tu_khoa": ["phap ly", "luat su", "tu van phap luat", "so huu tri tue", "an ninh", "bao ve"],
    },
}


def strip_accents(text: str) -> str:
    """Chuẩn hóa chuỗi tiếng Việt về dạng không dấu chữ thường để đối chiếu từ khóa."""
    normalized = unicodedata.normalize("NFD", text.replace("đ", "d").replace("Đ", "D"))
    return "".join(ch for ch in normalized if unicodedata.category(ch) != "Mn").lower().strip()


def map_keywords_to_nice(keywords: list[str]) -> list[dict[str, Any]]:
    """Ánh xạ danh sách từ khóa sản phẩm/dịch vụ sang các nhóm Nice phù hợp."""
    results: list[dict[str, Any]] = []
    for raw_kw in keywords:
        kw_clean = strip_accents(raw_kw)
        if not kw_clean:
            continue
        matched: list[dict[str, Any]] = []
        for class_num, info in NICE_CLASSES.items():
            score = 0
            matched_terms: list[str] = []
            for term in info["tu_khoa"]:
                if term in kw_clean or kw_clean in term:
                    score += len(term)
                    matched_terms.append(term)
            if score > 0:
                matched.append(
                    {
                        "nhom": class_num,
                        "ten_nhom": info["ten"],
                        "loai": info["loai"],
                        "diem_khop": score,
                        "tu_khoa_khop": matched_terms,
                    }
                )
        matched.sort(key=lambda item: (-item["diem_khop"], item["nhom"]))
        results.append(
            {
                "tu_khoa_goc": raw_kw,
                "goi_y_nhom": matched[:3],
            }
        )
    return results


def calculate_noip_fees(
    groups: list[dict[str, Any]],
    online_discount: bool = False,
) -> dict[str, Any]:
    """Tính chi tiết lệ phí nộp đơn, thẩm định và cấp bằng tại Cục SHTT."""
    if not groups:
        raise ValueError("Danh sách nhóm sản phẩm/dịch vụ không được rỗng.")

    num_classes = len(groups)
    filing_fee = FILING_FEE_PER_APP // 2 if online_discount else FILING_FEE_PER_APP
    publication_fee = PUBLICATION_FEE_PER_APP

    class_breakdowns: list[dict[str, Any]] = []
    total_search_fee = 0
    total_exam_fee = 0
    total_extra_items = 0

    for idx, grp in enumerate(groups):
        class_num = int(grp["nhom"])
        items = grp.get("danh_muc") or []
        item_count = len(items) if isinstance(items, list) else int(grp.get("so_luong", 1))
        if item_count <= 0:
            item_count = 1
        extra_items = max(0, item_count - MAX_BASE_ITEMS_PER_CLASS)
        total_extra_items += extra_items

        search_fee = SEARCH_FEE_PER_CLASS + extra_items * SEARCH_SURCHARGE_OVER_6
        exam_fee = EXAM_FEE_PER_CLASS + extra_items * EXAM_SURCHARGE_OVER_6
        total_search_fee += search_fee
        total_exam_fee += exam_fee

        class_breakdowns.append(
            {
                "thu_tu": idx + 1,
                "nhom": class_num,
                "ten_nhom": NICE_CLASSES.get(class_num, {}).get("ten", grp.get("mo_ta_nhom", "")),
                "so_san_pham_dich_vu": item_count,
                "so_muc_vuot_6": extra_items,
                "phi_tra_cuu": search_fee,
                "phi_tham_dinh": exam_fee,
                "tong_nhom": search_fee + exam_fee,
            }
        )

    total_filing_stage = filing_fee + publication_fee + total_search_fee + total_exam_fee

    # Giai đoạn cấp văn bằng
    raw_cert_fee = CERT_FEE_FIRST_CLASS + max(0, num_classes - 1) * CERT_FEE_EXTRA_CLASS
    cert_issue_fee = raw_cert_fee // 2 if online_discount else raw_cert_fee
    total_grant_stage = cert_issue_fee + CERT_REGISTRATION_FEE + CERT_PUBLICATION_FEE

    return {
        "can_cu_phap_ly": "Thông tư 263/2016/TT-BTC" + (" (áp dụng giảm lệ phí trực tuyến)" if online_discount else ""),
        "nop_truc_tuyen": online_discount,
        "so_nhom": num_classes,
        "tong_so_muc_vuot_6": total_extra_items,
        "giai_doan_nop_don": {
            "le_phi_nop_don": filing_fee,
            "phi_cong_bo_don": publication_fee,
            "tong_phi_tra_cuu": total_search_fee,
            "tong_phi_tham_dinh": total_exam_fee,
            "tong_cong": total_filing_stage,
        },
        "giai_doan_cap_bang": {
            "le_phi_cap_giay_chung_nhan": cert_issue_fee,
            "phi_dang_ba": CERT_REGISTRATION_FEE,
            "phi_cong_bo_quyet_dinh": CERT_PUBLICATION_FEE,
            "tong_cong": total_grant_stage,
        },
        "tong_chi_phi_du_kien_hai_giai_doan": total_filing_stage + total_grant_stage,
        "chi_tiet_theo_nhom": class_breakdowns,
    }


def format_vnd(amount: int) -> str:
    """Định dạng số tiền VND có dấu chấm phân cách hàng nghìn."""
    return f"{amount:,}".replace(",", ".") + " VND"


def print_human_report(report: dict[str, Any]) -> None:
    """In báo cáo phân nhóm Nice và dự toán phí Cục SHTT bằng tiếng Việt."""
    print("=== BÁO CÁO PHÂN NHÓM NICE & DỰ TOÁN LỆ PHÍ CỤC SHTT (NOIP) ===")
    if "anh_xa_tu_khoa" in report and report["anh_xa_tu_khoa"]:
        print("\n[1] Gợi ý phân nhóm Nice theo từ khóa:")
        for item in report["anh_xa_tu_khoa"]:
            print(f"  - Từ khóa: \"{item['tu_khoa_goc']}\"")
            if not item["goi_y_nhom"]:
                print("    -> Chưa khớp từ khóa mẫu; vui lòng tra cứu thêm Bảng 45 nhóm Nice.")
            else:
                for sug in item["goi_y_nhom"]:
                    print(f"    -> Nhóm {sug['nhom']:02d} ({sug['loai']}): {sug['ten_nhom']}")

    if "du_toan_phi" in report and report["du_toan_phi"]:
        fee = report["du_toan_phi"]
        print(f"\n[2] Dự toán lệ phí ({fee['can_cu_phap_ly']}):")
        print(f"  - Số nhóm đăng ký: {fee['so_nhom']}")
        print(f"  - Tổng mục vượt quá 6 sản phẩm/dịch vụ: {fee['tong_so_muc_vuot_6']}")
        for grp in fee["chi_tiet_theo_nhom"]:
            print(
                f"    * Nhóm {grp['nhom']:02d}: {grp['so_san_pham_dich_vu']} mục "
                f"(vượt {grp['so_muc_vuot_6']}) | Tra cứu: {format_vnd(grp['phi_tra_cuu'])} "
                f"| Thẩm định: {format_vnd(grp['phi_tham_dinh'])}"
            )
        f_stage = fee["giai_doan_nop_don"]
        g_stage = fee["giai_doan_cap_bang"]
        print(f"  - Lệ phí nộp đơn: {format_vnd(f_stage['le_phi_nop_don'])}")
        print(f"  - Phí công bố đơn: {format_vnd(f_stage['phi_cong_bo_don'])}")
        print(f"  - Tổng phí giai đoạn nộp đơn: {format_vnd(f_stage['tong_cong'])}")
        print(f"  - Tổng phí giai đoạn cấp bằng (dự kiến): {format_vnd(g_stage['tong_cong'])}")
        print(f"  => TỔNG CHI PHÍ DỰ KIẾN (2 GIAI ĐOẠN): {format_vnd(fee['tong_chi_phi_du_kien_hai_giai_doan'])}")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Phân nhóm Nice (1-45) và tính lệ phí đăng ký nhãn hiệu Cục SHTT Việt Nam."
    )
    parser.add_argument("--input", type=str, help="Đường dẫn file JSON hồ sơ đăng ký nhãn hiệu.")
    parser.add_argument("--keywords", type=str, help="Danh sách từ khóa sản phẩm/dịch vụ cách nhau bởi dấu phẩy.")
    parser.add_argument("--online", action="store_true", help="Áp dụng mức giảm lệ phí nộp hồ sơ trực tuyến.")
    parser.add_argument("--json", action="store_true", help="Xuất kết quả dưới dạng JSON.")
    args = parser.parse_args()

    if not args.input and not args.keywords:
        parser.error("Cần cung cấp ít nhất --input hoặc --keywords.")

    output: dict[str, Any] = {}

    if args.input:
        input_path = Path(args.input)
        data = json.loads(input_path.read_text(encoding="utf-8"))
        keywords = list(data.get("tu_khoa_san_pham_dich_vu") or [])
        if keywords:
            output["anh_xa_tu_khoa"] = map_keywords_to_nice(keywords)
        groups = data.get("nhom_san_pham_dich_vu") or []
        use_online = bool(args.online or data.get("nop_truc_tuyen", False))
        if groups:
            output["du_toan_phi"] = calculate_noip_fees(groups, online_discount=use_online)

    if args.keywords:
        kw_list = [k.strip() for k in args.keywords.split(",") if k.strip()]
        output["anh_xa_tu_khoa"] = map_keywords_to_nice(kw_list)

    if args.json:
        print(json.dumps(output, ensure_ascii=False, indent=2))
    else:
        print_human_report(output)

    return 0


if __name__ == "__main__":
    sys.exit(main())
