#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

INPUT_FILE="${1:-$ROOT_DIR/templates/sample-trademark-filing.json}"
OUTPUT_HTML="${2:-$ROOT_DIR/out/to-khai-08nh-xuat.html}"
PYTHON_BIN="${PYTHON_BIN:-python3}"

if ! command -v "$PYTHON_BIN" >/dev/null 2>&1; then
  PYTHON_BIN="python"
fi

echo "=== [1/3] Phân nhóm Nice & Dự toán lệ phí Cục SHTT ==="
"$PYTHON_BIN" "$SCRIPT_DIR/nice_class_fee_engine.py" --input "$INPUT_FILE"

echo ""
echo "=== [2/3] Đánh giá khả năng phân biệt nhãn hiệu (Điều 73-74 Luật SHTT) ==="
node "$SCRIPT_DIR/distinctiveness_scorer.ts" --input "$INPUT_FILE"

echo ""
echo "=== [3/3] Xuất Tờ khai 08-NH chuẩn A4 ==="
node "$SCRIPT_DIR/form_08nh_exporter.js" --input "$INPUT_FILE" --output "$OUTPUT_HTML"
