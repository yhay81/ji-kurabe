[CmdletBinding()]
param()
$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Worker = Get-Content (Join-Path $RepoRoot "src\worker.tsx") -Raw
$Scripts = (Get-Content (Join-Path $RepoRoot "public\common.js") -Raw) + (Get-Content (Join-Path $RepoRoot "public\specimens.js") -Raw)
$Styles = Get-Content (Join-Path $RepoRoot "public\styles.css") -Raw
$Expected = @("noto-sans-jp", "noto-serif-jp", "biz-udpgothic", "dela-gothic-one", "zen-kurenaido", "kaisei-decol")

foreach ($Slug in $Expected) {
    $FontRoot = Join-Path $RepoRoot "public\fonts\$Slug"
    $CssPath = Join-Path $FontRoot "font.css"
    $LicensePath = Join-Path $FontRoot "OFL.txt"
    if (-not (Test-Path -LiteralPath $CssPath)) { throw "Font CSS missing: $Slug" }
    if (-not (Test-Path -LiteralPath $LicensePath)) { throw "Font license missing: $Slug" }
    $FontCss = Get-Content -LiteralPath $CssPath -Raw
    if ($FontCss -match 'https?://') { throw "External font request found: $Slug" }
    if ($FontCss -notmatch '\.woff2') { throw "WOFF2 source missing: $Slug" }
    $Files = Get-ChildItem (Join-Path $FontRoot "files") -Filter "*.woff2" -File
    if ($Files.Count -lt 1) { throw "Font shards missing: $Slug" }
    if ((Get-Content -LiteralPath $LicensePath -Raw) -notmatch 'SIL OPEN FONT LICENSE') { throw "Unexpected license: $Slug" }
}

if ($Worker -notmatch 'ji-kurabe\.yhay81\.com') { throw "Canonical custom domain missing" }
if ($Worker -notmatch 'font-src ''self''') { throw "Self-hosted font CSP missing" }
if ($Worker -match 'unsafe-inline|unsafe-eval') { throw "Unsafe CSP token found" }
if (($Worker + $Scripts) -match '(?i)public validation|success criteria|experiment|仮説|成功条件|市場スコア|収益性|innerHTML|eval\(|new Function') { throw "Unsafe or meta product copy" }
if ($Styles -match '(?i)gradient') { throw "Gradient design found" }
if ($Styles -notmatch 'clamp\(1\.7rem, 3\.4vw, 2\.15rem\)') { throw "Bounded heading scale missing" }
if ($Scripts -match 'sample_changed[^\n]+value|fontSlug[^\n]+input\.value') { throw "Sample text may be included in metrics" }
if ($Worker -notmatch 'OFL-1\.1' -or $Worker -notmatch '公式OFL原文') { throw "License confirmation path missing" }
if ($Worker -notmatch '入力文はこの端末の表示だけ') { throw "Local-only sample statement missing" }
Write-Output "Product release contract is satisfied"
