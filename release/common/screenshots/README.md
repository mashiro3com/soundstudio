# スクリーンショット

- ja/  : 日本語ストア用 (「全言語向け」= 既定の掲載情報にアップロード)
- en/  : 英語ストア用
- raw-ja/, raw-en/ : 元の撮影画像 (加工の入力)

再生成: pwsh release\tools\make-screenshots.ps1 -Lang ja|en [-Order '2,0,1,3,4']
-Order は、撮影した画像(ファイル名順)を Play,Library,Mix,Compact,EQ の並びに直す番号。

## 撮影 (raw-ja / raw-en)
実機の拡張機能は使わず、モックの chrome API を付けたハーネスで撮る (2x の PNG)。
  pwsh release\tools\shot-harness\capture.ps1 -Lang ja -Out release\common\screenshots\raw-ja
  pwsh release\tools\shot-harness\capture.ps1 -Lang en -Out release\common\screenshots\raw-en
そのあと make-screenshots.ps1 で store-01〜05 を合成する。
raw-old-kawaiisoft/ は、旧キャラ時代の撮影画像 (使わない)。
