[CmdletBinding()]
param([switch]$Local)
$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Wrangler = Join-Path $RepoRoot "node_modules\.bin\wrangler.cmd"
$Target = if ($Local) { "--local" } else { "--remote" }
$Sql = (Get-Content (Join-Path $PSScriptRoot "product-metrics.sql")) -join " "
$Output = & $Wrangler d1 execute ji-kurabe $Target --json --command $Sql
if ($LASTEXITCODE -ne 0) { throw "D1 metrics query failed" }
$Row = ((($Output -join [Environment]::NewLine) | ConvertFrom-Json)[0]).results[0]
$Visitors = [int]$Row.visitors
function Get-Percent([int]$Numerator, [int]$Denominator) {
    if ($Denominator -eq 0) { return $null }
    return [Math]::Round(($Numerator / $Denominator) * 100, 1)
}
[ordered]@{
    generated_at = (Get-Date).ToUniversalTime().ToString("o")
    service = "ji-kurabe"
    environment = if ($Local) { "local" } else { "production" }
    funnel = [ordered]@{
        visitors = $Visitors
        writers = [int]$Row.writers
        filterers = [int]$Row.filterers
        viewers = [int]$Row.viewers
        savers = [int]$Row.savers
        comparers = [int]$Row.comparers
        source_users = [int]$Row.source_users
        returned = [int]$Row.returned
        visitors_7d = [int]$Row.visitors_7d
    }
    rates = [ordered]@{
        write_percent = Get-Percent ([int]$Row.writers) $Visitors
        compare_percent = Get-Percent ([int]$Row.comparers) $Visitors
        source_percent = Get-Percent ([int]$Row.source_users) $Visitors
    }
} | ConvertTo-Json -Depth 4
