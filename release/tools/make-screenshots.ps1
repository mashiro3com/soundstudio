param([string]$Lang = "ja", [string]$Order = "0,1,2,3,4")
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$base = Join-Path $root 'common\screenshots'
$dir = if ($Lang -eq 'en') { Join-Path $base 'raw-en' } else { Join-Path $base 'raw-ja' }
$outDir = if ($Lang -eq 'en') { Join-Path $base 'en' } else { Join-Path $base 'ja' }
New-Item -ItemType Directory -Force $outDir | Out-Null
$chibi = [System.Drawing.Image]::FromFile((Join-Path $root '..\dev\assets\chibi.png' | Resolve-Path))
if (-not (Test-Path $dir) -or -not (Get-ChildItem $dir -File)) { Write-Error "元スクリーンショットを $dir に入れてください (撮影順: Play / Library / Mix / コンパクト / EQ)"; exit 1 }
$OrderList = @($Order -split "," | ForEach-Object { [int]$_ })
$srcs = @(Get-ChildItem $dir -File | Where-Object { $_.Name -notlike 'store-*' } | Sort-Object Name)   # -Order で「Play,Library,Mix,Compact,EQ」の並びに直す

function RoundRect($x, $y, $w, $h, $r) {
  $p = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure(); return $p
}

# index, crop(x,y,w,h), scale, title, sub
$plan = @(
  @{ i = 0; c = @(0, 0, 417, 724); s = 1.0; t = 'キーも速度も、ひとつのパネルで'; u = 'Key, speed and effects in one panel' },
  @{ i = 1; c = @(0, 0, 416, 560); s = 1.3; t = '曲ごとに設定を保存'; u = 'Save settings for each song' },
  @{ i = 2; c = @(0, 0, 417, 700); s = 1.05; t = '6つのルームでリバーブ'; u = 'Reverb with 6 rooms' },
  @{ i = 3; c = @(40, 50, 380, 620); s = 1.2; e = @(0, 0, 372, 606); es = 1.2; t = 'ツールバー直下のコンパクト表示'; u = 'Compact view under the toolbar' },
  @{ i = 4; c = @(0, 20, 412, 370); s = 1.6; e = @(0, 0, 420, 400); es = 1.55; t = '7バンドEQ'; u = '7-band EQ with presets' }
)

$n = 1
foreach ($p in $plan) {
  $src = [System.Drawing.Image]::FromFile($srcs[$OrderList[$p.i]].FullName)
  $bmp = New-Object System.Drawing.Bitmap 1280, 800
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.TextRenderingHint = 'AntiAliasGridFit'; $g.PixelOffsetMode = 'HighQuality'
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.Rectangle 0, 0, 1280, 800), [System.Drawing.Color]::FromArgb(58, 24, 40), [System.Drawing.Color]::FromArgb(194, 67, 127), 35)
  $g.FillRectangle($bg, 0, 0, 1280, 800)
  # 薄いちびキャラ
  $ia = New-Object System.Drawing.Imaging.ImageAttributes
  $cm = New-Object System.Drawing.Imaging.ColorMatrix; $cm.Matrix33 = 0.16
  $ia.SetColorMatrix($cm)
  $g.DrawImage($chibi, (New-Object System.Drawing.Rectangle -30, 330, 520, 520), 0, 0, $chibi.Width, $chibi.Height, [System.Drawing.GraphicsUnit]::Pixel, $ia)

  # スクリーンショット (角丸 + 影)
  $crop = if ($Lang -eq 'en' -and $p.e) { $p.e } else { $p.c }; $p.c = $crop; if ($Lang -eq 'en' -and $p.es) { $p.s = $p.es }; $cw = [int]($p.c[2] * $p.s); $ch = [int]($p.c[3] * $p.s)
  $ch = [Math]::Min($ch, 720)
  $sx = 1280 - 80 - $cw; $sy = [int]((800 - $ch) / 2)
  for ($k = 14; $k -ge 1; $k--) {
    $sb = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(7, 0, 0, 0))
    $sp = RoundRect ($sx - $k) ($sy - $k + 8) ($cw + 2 * $k) ($ch + 2 * $k) (18 + $k)
    $g.FillPath($sb, $sp)
  }
  $path = RoundRect $sx $sy $cw $ch 18
  $g.SetClip($path)
  $srcH = [int]($ch / $p.s)
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle $sx, $sy, $cw, $ch), $p.c[0], $p.c[1], $p.c[2], [Math]::Min($srcH, $p.c[3]), [System.Drawing.GraphicsUnit]::Pixel)
  $g.ResetClip()
  $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(90, 255, 255, 255), 2)
  $g.DrawPath($pen, $path)

  # テキスト
  $f1 = New-Object System.Drawing.Font 'Yu Gothic UI', 34, ([System.Drawing.FontStyle]::Bold)
  $f2 = New-Object System.Drawing.Font 'Yu Gothic UI', 17, ([System.Drawing.FontStyle]::Regular)
  $f3 = New-Object System.Drawing.Font 'Yu Gothic UI', 15, ([System.Drawing.FontStyle]::Bold)
  $g.DrawString('Kawaii Sound Studio', $f3, [System.Drawing.Brushes]::MistyRose, 70, 70)
  $rect = New-Object System.Drawing.RectangleF 70, 270, ($sx - 120), 160
  $tt = if ($Lang -eq 'en') { $p.u } else { $p.t }
  $g.DrawString($tt, $f1, [System.Drawing.Brushes]::White, $rect)
  if ($Lang -ne 'en') { $g.DrawString($p.u, $f2, [System.Drawing.Brushes]::MistyRose, 72, 400) }

  $name = '{0}\store-{1:D2}.png' -f $outDir, $n
  $bmp.Save($name, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $src.Dispose(); $n++
}
$chibi.Dispose()
Get-ChildItem $outDir -Filter 'store-*.png' | Select-Object Name, Length




