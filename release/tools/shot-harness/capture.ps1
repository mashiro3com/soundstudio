# 撮影用ハーネスで、パネルの画面を 2x で撮る。使い方: pwsh capture.ps1 -Lang ja -Out ..\..\common\screenshots\raw-ja
param([string]$Lang = "ja", [string]$Out)
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe" }
New-Item -ItemType Directory -Force $Out | Out-Null
$srv = Start-Process node -ArgumentList "`"$here\serve.mjs`" 4401" -PassThru -WindowStyle Hidden
Start-Sleep 1
try {
  # 撮影順 = make-screenshots.ps1 の Play / Library / Mix / コンパクト / EQ
  $scenes = @(
    @{ n = '1-play';    qs = "?scene=play&lang=$Lang";    w = 417; h = 724 },
    @{ n = '2-library'; qs = "?scene=library&lang=$Lang"; w = 417; h = 724 },
    @{ n = '3-mix';     qs = "?scene=mix&lang=$Lang";     w = 417; h = 724 },
    @{ n = '4-compact'; qs = "?scene=compact&mini=1&lang=$Lang"; w = 372; h = 606 },
    @{ n = '5-eq';      qs = "?scene=eq&lang=$Lang";      w = 417; h = 724 }
  )
  foreach ($s in $scenes) {
    $qs = [uri]::EscapeDataString($s.qs)
    $tmp = Join-Path $env:TEMP ("shot-" + $s.n + ".png")
    & $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --window-size=700,900 --virtual-time-budget=5000 "--screenshot=$tmp" "http://localhost:4401/frame.html?w=$($s.w)&h=$($s.h)&qs=$qs" 2>&1 | Out-Null
    $dst = Join-Path $Out ("$($s.n).png")
    & node -e "require('$($here -replace '\\','/')/../../common/web/node_modules/sharp')('$($tmp -replace '\\','/')').extract({left:0,top:0,width:$($s.w*2),height:$($s.h*2)}).toFile('$($dst -replace '\\','/')').then(()=>console.log('$($s.n)'))"
  }
} finally { Stop-Process -Id $srv.Id -Force }
