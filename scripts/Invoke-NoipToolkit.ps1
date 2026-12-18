<#
.SYNOPSIS
    Chạy quy trình kiểm tra nhãn hiệu, tính lệ phí Cục SHTT và xuất Tờ khai 08-NH.
.DESCRIPTION
    Thực thi lần lượt 3 công cụ: nice_class_fee_engine.py, distinctiveness_scorer.ts và form_08nh_exporter.js.
.PARAMETER InputPath
    Đường dẫn file JSON hồ sơ đăng ký nhãn hiệu.
.PARAMETER OutputHtmlPath
    Đường dẫn file HTML Tờ khai 08-NH đầu ra.
.PARAMETER PythonExe
    Đường dẫn trình thông dịch Python 3.12.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$InputPath = "",

    [Parameter(Mandatory = $false)]
    [string]$OutputHtmlPath = "",

    [Parameter(Mandatory = $false)]
    [string]$PythonExe = "python"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($InputPath)) {
    $InputPath = Join-Path $RootDir "templates\sample-trademark-filing.json"
}
if ([string]::IsNullOrWhiteSpace($OutputHtmlPath)) {
    $OutputHtmlPath = Join-Path $RootDir "out\to-khai-08nh-xuat.html"
}

Write-Host "=== [1/3] Phân nhóm Nice & Dự toán lệ phí Cục SHTT ===" -ForegroundColor Cyan
& $PythonExe (Join-Path $PSScriptRoot "nice_class_fee_engine.py") --input $InputPath
if ($LASTEXITCODE -ne 0) { throw "Lỗi khi chạy nice_class_fee_engine.py" }

Write-Host "`n=== [2/3] Đánh giá khả năng phân biệt nhãn hiệu (Điều 73-74 Luật SHTT) ===" -ForegroundColor Cyan
& node (Join-Path $PSScriptRoot "distinctiveness_scorer.ts") --input $InputPath
if ($LASTEXITCODE -ne 0) { throw "Lỗi khi chạy distinctiveness_scorer.ts" }

Write-Host "`n=== [3/3] Xuất Tờ khai 08-NH chuẩn A4 ===" -ForegroundColor Cyan
& node (Join-Path $PSScriptRoot "form_08nh_exporter.js") --input $InputPath --output $OutputHtmlPath
if ($LASTEXITCODE -ne 0) { throw "Lỗi khi chạy form_08nh_exporter.js" }
