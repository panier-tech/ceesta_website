---
title: "ゲーミングfastfetchを作ろう！"
description: "OSのロゴを3D回転させながらレインボーに光らせるシェルスクリプトを作成する。"
pubDate: 2026-12-04
order: 2
tags:
  - Shell
draft: false
---

## はじめに

頻繁にOS変えてる ceesta です。

皆さんはFastfetchを知っていますか？

Fastfetchは、OSやCPU、メモリ、ディスクなどのシステム情報をターミナル上に表示する、C言語で書かれたツールです。何を言っているのかわからないと思いますが、要するに、

**「何のOS使ってるの？」と聞かれたときに、OSのロゴとシステム情報をかっこよく表示できるやつ**

です。

fastfetchバージョン 2.71.0 以降では、ロゴを3D回転させる機能が追加されました。そこで、今回はOSのロゴを3D回転させながらレインボーに光らせるシェルスクリプトを作成します。今回作成したスクリプトはgithubで公開しています。

https://github.com/panier-tech/gaming-fastfetch

完成品
![ゲーミングFastfetch 完成品](/videos/articles/gaming-fastfetch/gaming-fastfetch-video.mp4)

## 環境
今回の私の環境は以下の通りです。

| 項目        | 環境               |
| --------- | ---------------- |
| OS        | Artix Linux      |
| Shell     | Bash             |
| fastfetch | 2.71.0以降         |
| Terminal  | Foot             |
| 使用ツール     | awk, tput, sleep |

基本的にほとんど制限はありません。必要なものとして、Bashとfastfetch 2.71.0以降があれば動作します。加えて、awk、tput、seqなどの一般的なコマンドと、ANSIエスケープシーケンスに対応したターミナルです。

Artix Linux でやっているのは単に趣味です。
## 1. まずは動かしてみる
fastfetchのロゴを回転させながら、色を変化させるスクリプトを作ります。

基本的な仕組みは単純です。
- fastfetchのロゴを回転させる
- 色相を少しずつ変化させる
- 一定間隔で画面を更新する
### fastfetchのアニメーション
先ほど触れたように、fastfetch 2.71.0以降にはロゴを回転させる機能があります。
```bash
"$FASTFETCH" --structure none \
  --logo-type spin \
  --logo-spin-angle "$angle" \
  --logo-spin-tilt "$tilt" \
  --logo-color-1 "$c1" \
  --logo-color-2 "$c2" \
  --logo-color-3 "$c3" \
  "$@"
```
`--logo-type spin` で回転するロゴを指定し、`--logo-spin-angle` と `--logo-spin-tilt` で回転角度を調整しています。また、`--logo-color-1` から `--logo-color-3` でロゴの色を指定できます。

ここで最後に書いた `"$@"` はスクリプトに渡された引数を、そのままfastfetchに引き渡すためのものです。例えば、
```bash
./fastfetch-gaming.sh --config myconfig.json
```
と実行すれば、追加した引数がfastfetchにも渡されます。

このようにしておけば、スクリプト側でfastfetchのオプションをすべて再実装する必要がありません。
### 色を変化させる
今回の色の変化にはHSV色空間を利用します。HSVは次の3つの要素で色を表現する方式です。
- H（Hue）：色相
- S（Saturation）：彩度
- V（Value）：明度
今回は彩度と明度を最大に固定し、色相だけを変化させます。色相は0〜360度で表現され、値を変化させることで赤、黄、緑、シアン、青、マゼンタといった色を順番に作れます。これをfastfetchで利用できる16進数のカラーコードに変換します。
```bash
hsv_to_hex() {
  awk -v h="$1" 'BEGIN {
    ...
    printf "#%02x%02x%02x", r, g, b
  }'
}
```
`awk` を使ってHSVからRGBへの変換を行い、最終的に `#ff0000` のような形式で出力しています。

メインループでは、色相を少しずつ増加させます。
```bash
hue=$(( (hue + 32) % 360 ))
```
360を超えた場合は0に戻すことで、色が途切れることなく循環します。
### カーソルの制御
アニメーションを表示するための準備をします。
```bash
(
  trap 'tput cnorm 2>/dev/null || true' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM

  tput civis
  ...
)
```

`( ... )` は、処理全体をサブシェルで実行するための構文です。アニメーションを通常の画面とは別の領域に表示できるため、終了時に元の画面へ戻すことができます。

`tput civis` はカーソルを非表示にするコマンドです。アニメーション中にカーソルが点滅すると邪魔になるため、最初に隠しておきます。一方、非表示にしたカーソルはスクリプトの終了時に元に戻す必要があります。そこで `trap` を使います。`trap '...' EXIT` は、シェルが終了するときに指定した処理を実行する仕組みです。ここでは `tput cnorm` によってカーソルを再表示しています。

また、`INT` と `TERM` を受け取った場合は、それぞれ適切な終了コードで終了します。終了時には `EXIT` のトラップも実行されるため、カーソルの復旧処理が行われます。これを忘れると、Ctrl+Cで終了した後もカーソルが消えたままになってしまいます。
### 完成したスクリプト
```bash
#!/usr/bin/env bash

set -u

FASTFETCH="${FASTFETCH:-fastfetch}"

( 
  # カーソルの処理
  trap 'tput cnorm 2>/dev/null || true' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM

  tput civis

  hue=0
  angle=0

  # 色相(HSV)から16進数カラーコード(#ff0000)に変換
  hsv_to_hex() {
    awk -v h="$1" 'BEGIN {
      h = h % 360
      c = 255
      x = int(c * (1 - ((h / 60) % 2 - 1 < 0 ? -((h / 60) % 2 - 1) : (h / 60) % 2 - 1)))

      if      (h < 60)  { r=c; g=x; b=0 }
      else if (h < 120) { r=x; g=c; b=0 }
      else if (h < 180) { r=0; g=c; b=x }
      else if (h < 240) { r=0; g=x; b=c }
      else if (h < 300) { r=x; g=0; b=c }
      else              { r=c; g=0; b=x }

      printf "#%02x%02x%02x", r, g, b
    }'
  }

  # メインループ
  while true; do
    for tilt in $(seq -80 2 80) $(seq 80 -2 -80); do
      angle=$(( (angle + 10) % 360 ))
      hue=$(( (hue + 32) % 360 ))

      c1=$(hsv_to_hex "$hue")
      c2=$(hsv_to_hex "$((hue + 60))")
      c3=$(hsv_to_hex "$((hue + 120))")

      printf '\033[H\033[2J'

      "$FASTFETCH" --structure none \
        --logo-type spin \
        --logo-spin-angle "$angle" \
        --logo-spin-tilt "$tilt" \
        --logo-color-1 "$c1" \
        --logo-color-2 "$c2" \
        --logo-color-3 "$c3" \
	"$@"

      sleep 0.03
    done
  done
)
```

## 2. 改良してみる
最初のスクリプトでもアニメーション自体は動きます。しかし、実際に使ってみるといくつか気になる点が出てきます。
### 画面のチラつき
最初の実装では、毎フレーム画面全体を消去していました。
```bash
printf '\033[H\033[2J'
```
`\033[H` はカーソルを画面左上に移動させ、`\033[2J` は画面全体を消去するエスケープシーケンスです。毎回画面を真っ白にしてから描画し直すような動作になるため、どうしてもチラつきが発生します。そこで、画面全体を消去する方式をやめ、前のフレームに上書きする方式に変更します。さらに、代替画面バッファを利用します。
```bash
printf '\033[?1049h\033[?25l'
```
`\033[?1049h` は代替画面バッファへの切り替えです。通常のターミナル画面とは別の領域に描画できるため、アニメーションの表示によって通常のターミナル履歴が汚れることを防げます。終了時には次の処理を実行します。
```bash
printf '\033[?2026l\033[?25h\033[?1049l'
```
それぞれ、
- `?2026l`：同期出力モードを解除
- `?25h`：カーソルを再表示
- `?1049l`：通常の画面に戻る
という意味です。これらを `EXIT` のトラップに登録しておくことで、スクリプトの終了時に画面の状態を復旧できます。
### 色の計算をまとめる
最初の実装では、1フレームごとに `awk` を3回起動していました。
```bash
c1=$(hsv_to_hex "$hue")
c2=$(hsv_to_hex "$((hue + 60))")
c3=$(hsv_to_hex "$((hue + 120))")
```
色を1つ計算するたびに `awk` のプロセスを起動しているため、少し無駄があります。そこで、1回の `awk` の実行で複数の色を計算するように変更します。
```bash
get_gaming_colors() {
  awk -v base_h="$1" '
    function hsv2hex(h, ...) {
      ...
    }
    BEGIN {
      printf "%s %s %s %s %s",
        hsv2hex(base_h),
        hsv2hex(base_h + 72),
        hsv2hex(base_h + 144),
        hsv2hex(base_h + 216),
        hsv2hex(base_h + 288)
    }'
}
```
今回は色相を72度ずつずらした5色を生成しています。これによって、1フレームあたりの `awk` の起動回数を3回から1回に減らせました。また、色を5つ生成することで、ロゴだけでなくfastfetchのキーやタイトルにも色を割り当てられるようになります（今回はfastfetchのキーやタイトルを消して表示していますが）。
### fastfetchの出力が白くなる問題
ここで少し厄介な問題がありました。画面への描画を一度変数に格納するように変更すると、なぜか色が付かなくなってしまいます。
```bash
output="$("$FASTFETCH" ...)"
```
これは、fastfetchが出力先を判定しているためです。通常、fastfetchは出力先がターミナルなのか、それ以外なのかを判定します。このコードでは、出力先がターミナルではなくシェル変数への代入になっています。そのため、fastfetchがパイプなどへの出力と判断し、カラー出力を無効にしてしまいます。そこで、次のオプションを追加します。
```bash
--pipe false
```
これによって、出力先がターミナルでなくてもカラー出力を有効にできます。変数に格納した出力を後からターミナルに描画する場合には、このような指定が必要になります。
### 残像の問題

変数に格納した出力を描画する際には、もう一つ問題があります。ロゴの形状によって、フレームごとに出力される行の長さが変化します。例えば、前のフレームでは次のような行があったとします。
```bash
XXXXXXXXXXXXXXXXXXXX
```
次のフレームが短くなって、
```bash
QQQQQQQQQQ
```
となった場合、単純に上書きするだけでは
```bash
QQQQQQQQQQXXXXXXXXXX
```
となってしまい、右側に古い文字が残ってしまいます。これを防ぐため、改行の直前に `\033[K` を挿入します。
```bash
${output//$'\n'/$'\033[K\n'}
```
`\033[K` はカーソル位置から行末までを消去するエスケープシーケンスです。これによって、前のフレームの文字が残る問題を防げます。
### 同期出力モード
最後に、描画時のチラつきをさらに抑えるため、同期出力モードを利用します。
```bash
printf '\033[?2026h\033[H%s\033[K\033[J\033[?2026l' "$output"
```
`\033[?2026h` で同期出力モードを有効にし、描画が終わったら `\033[?2026l` で解除します。同期出力モードでは、有効になっている間の画面更新を保留し、解除時にまとめて反映します。そのため、途中まで描画された状態が画面に表示されにくくなり、フレーム単位で滑らかに切り替わるようになります。対応状況はターミナルによって異なりますが、比較的新しいターミナルで利用できます。
### フレームレートの調整
最後に、フレーム間の待ち時間を調整します。
```bash
sleep 0.025
```
0.025秒は40FPS相当の待ち時間です。ただし、実際にはfastfetchの実行や画面描画にも時間がかかるため、実際のフレームレートは40FPSを下回る場合があります。待ち時間を短くすれば滑らかになります。自分の環境に合わせて調整するとよいでしょう。
## 3. 完成！
以上の改良を加えたものが改良版スクリプトです。最初の実装と比べて、画面の復旧処理、カラー出力、描画方法などを改善しました。

改良版スクリプト
```bash
#!/usr/bin/env bash

set -u

FASTFETCH="${FASTFETCH:-fastfetch}"

for arg in "$@"; do
  case "$arg" in
    -h|--help|-v|--version|--list-*)
      exec "$FASTFETCH" "$@"
      ;;
  esac
done

(
  trap 'printf "\033[?2026l\033[?25h\033[?1049l" 2>/dev/null || true' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM

  printf '\033[?1049h\033[?25l'

  hue=0
  angle=0

  get_gaming_colors() {
    awk -v base_h="$1" '
    function hsv2hex(h,   c, x, r, g, b) {
      h = (h % 360 + 360) % 360
      c = 255
      x = int(c * (1 - ((h / 60) % 2 - 1 < 0 ? -((h / 60) % 2 - 1) : (h / 60) % 2 - 1)))
      if      (h < 60)  { r=c; g=x; b=0 }
      else if (h < 120) { r=x; g=c; b=0 }
      else if (h < 180) { r=0; g=c; b=x }
      else if (h < 240) { r=0; g=x; b=c }
      else if (h < 300) { r=x; g=0; b=c }
      else              { r=c; g=0; b=x }
      return sprintf("#%02x%02x%02x", r, g, b)
    }
    BEGIN {
      printf "%s %s %s %s %s",
        hsv2hex(base_h),
        hsv2hex(base_h + 72),
        hsv2hex(base_h + 144),
        hsv2hex(base_h + 216),
        hsv2hex(base_h + 288)
    }'
  }

  while true; do
    for tilt in $(seq -80 3 80) $(seq 80 -3 -80); do
      angle=$(( (angle + 12) % 360 ))
      hue=$(( (hue + 18) % 360 ))

      read -r c1 c2 c3 c_key c_title <<< "$(get_gaming_colors "$hue")"

      # --pipe false を追加して、変数格納時でも強制的にフルカラー出力させる
      output="$("$FASTFETCH" \
	 --structure none \
        --pipe false \
        --logo-type spin \
        --logo-spin-angle "$angle" \
        --logo-spin-tilt "$tilt" \
        --logo-color-1 "$c1" \
        --logo-color-2 "$c2" \
        --logo-color-3 "$c3" \
        --color-keys "$c_key" \
        --color-title "$c_title" \
        --color-separator "$c1" \
        --percent-type 2 \
        "$@")"

      printf '\033[?2026h\033[H%s\033[K\033[J\033[?2026l' "${output//$'\n'/$'\033[K\n'}"

      sleep 0.025
    done
  done
)
```
単にfastfetchを実行するだけでも十分便利ですが、こうして少し手を加えるだけで、いつものターミナルをちょっと楽しいものにできます。

ぜひ自分の環境でもゲーミングfastfetchを試してみてください。
