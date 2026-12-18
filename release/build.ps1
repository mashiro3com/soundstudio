# dev/ から release/v<version>/ を作り、ストア提出用 zip も生成する。
# 使い方:  pwsh release\build.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$dev = Join-Path $root 'dev'
$version = (Get-Content (Join-Path $dev 'manifest.json') -Raw | ConvertFrom-Json).version
$out = Join-Path $PSScriptRoot "v$version"
$pkg = Join-Path $out 'extension'

if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory -Force $pkg | Out-Null

# 拡張機能に必要なものだけをコピー (開発用ファイルは含めない)
$include = 'manifest.json','background.js','content.js','pv.js','sidepanel.html','sidepanel.css','sidepanel.js','_locales','assets','icons','fonts'
foreach ($i in $include) { Copy-Item (Join-Path $dev $i) $pkg -Recurse -Force }

$zip = Join-Path $out "kawaii-sound-studio-$version.zip"
Compress-Archive -Path (Join-Path $pkg '*') -DestinationPath $zip -Force
Copy-Item (Join-Path $dev 'README.md') (Join-Path $out 'README.md')

"{0}  ({1:N1} MB)" -f $zip, ((Get-Item $zip).Length / 1MB)
