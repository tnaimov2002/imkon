# Generates skeleton locale files + extraNamespaces.ts for new feature namespaces.
# Additive only: never overwrites an existing locale file.
$ErrorActionPreference = 'Stop'
$root = 'C:\Users\tnaim\Downloads\imkon-main\packages\i18n\src'
$locales = @('uz', 'uz-cyrl', 'ru', 'en')
$namespaces = @(
  'academy','accessibility','animals','artisanal','bolalar','buddy',
  'certifications','chapters','crisis','data-portability','e-imzo',
  'embed-widgets','estate','events','foundation','gaming','garden',
  'gov-statistics','international','mentor','multi-account','mygov-sso',
  'offline','oila','oral-history','podcasts','premium','research',
  'services-marketplace','social','speakers-bureau','theme-settings','time-bank'
)

function ToVarName([string]$locale, [string]$ns) {
  $l = ($locale -split '-' | ForEach-Object { $_.Substring(0,1).ToUpper() + $_.Substring(1) }) -join ''
  $n = ($ns -split '-' | ForEach-Object { $_.Substring(0,1).ToUpper() + $_.Substring(1) }) -join ''
  return ($l.Substring(0,1).ToLower() + $l.Substring(1) + $n)
}

$created = 0
foreach ($loc in $locales) {
  foreach ($ns in $namespaces) {
    $path = Join-Path $root "locales\$loc\$ns.json"
    if (-not (Test-Path $path)) {
      Set-Content -Path $path -Value '{}' -Encoding utf8 -NoNewline
      $created++
    }
  }
}

$lines = New-Object System.Collections.Generic.List[string]
$lines.Add('/**')
$lines.Add(' * Auto-registered feature namespaces (additive — one JSON per feature per locale).')
$lines.Add(' * Feature batches fill their own namespace files; this module is the single')
$lines.Add(' * registration point so packages/i18n/src/index.ts stays conflict-free.')
$lines.Add(' */')
foreach ($loc in $locales) {
  foreach ($ns in $namespaces) {
    $var = ToVarName $loc $ns
    $lines.Add("import $var from './locales/$loc/$ns.json';")
  }
}
$lines.Add('')
$nsList = ($namespaces | ForEach-Object { "'$_'" }) -join ', '
$lines.Add("export const EXTRA_NS = [$nsList] as const;")
$lines.Add('')
$lines.Add('export const EXTRA_RESOURCES = {')
foreach ($loc in $locales) {
  $entries = ($namespaces | ForEach-Object { "'$_': $(ToVarName $loc $_)" }) -join ', '
  $lines.Add("  '$loc': { $entries },")
}
$lines.Add('} as const;')
$lines.Add('')
Set-Content -Path (Join-Path $root 'extraNamespaces.ts') -Value ($lines -join "`n") -Encoding utf8
Write-Host "Created $created locale skeletons + extraNamespaces.ts ($($namespaces.Count) namespaces x $($locales.Count) locales)"
