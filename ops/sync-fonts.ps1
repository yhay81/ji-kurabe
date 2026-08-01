[CmdletBinding()]
param()
$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Specs = @(
    @{ Package = "@fontsource-variable/noto-sans-jp"; Css = "wght.css"; Slug = "noto-sans-jp" },
    @{ Package = "@fontsource-variable/noto-serif-jp"; Css = "wght.css"; Slug = "noto-serif-jp" },
    @{ Package = "@fontsource/biz-udpgothic"; Css = "400.css"; Slug = "biz-udpgothic" },
    @{ Package = "@fontsource/dela-gothic-one"; Css = "400.css"; Slug = "dela-gothic-one" },
    @{ Package = "@fontsource/zen-kurenaido"; Css = "400.css"; Slug = "zen-kurenaido" },
    @{ Package = "@fontsource/kaisei-decol"; Css = "500.css"; Slug = "kaisei-decol" }
)

foreach ($Spec in $Specs) {
    $PackageRoot = Join-Path $RepoRoot ("node_modules\" + $Spec.Package.Replace("/", "\"))
    $CssSource = Join-Path $PackageRoot $Spec.Css
    if (-not (Test-Path -LiteralPath $CssSource)) { throw "Font CSS missing: $CssSource" }
    $TargetRoot = Join-Path $RepoRoot ("public\fonts\" + $Spec.Slug)
    $FilesTarget = Join-Path $TargetRoot "files"
    New-Item -ItemType Directory -Path $FilesTarget -Force | Out-Null
    Copy-Item -LiteralPath $CssSource -Destination (Join-Path $TargetRoot "font.css") -Force
    $Css = Get-Content -LiteralPath $CssSource -Raw
    $Matches = [regex]::Matches($Css, 'url\(\.\/files\/([^)]+\.woff2)\)')
    if ($Matches.Count -lt 1) { throw "No WOFF2 references found for $($Spec.Slug)" }
    foreach ($Match in $Matches) {
        $FileName = $Match.Groups[1].Value
        Copy-Item -LiteralPath (Join-Path $PackageRoot "files\$FileName") -Destination (Join-Path $FilesTarget $FileName) -Force
    }
    $LicenseSource = Join-Path $PackageRoot "LICENSE"
    if (-not (Test-Path -LiteralPath $LicenseSource)) { throw "Font license missing: $LicenseSource" }
    Copy-Item -LiteralPath $LicenseSource -Destination (Join-Path $TargetRoot "OFL.txt") -Force
    Write-Output "$($Spec.Slug): $($Matches.Count) font shards"
}
