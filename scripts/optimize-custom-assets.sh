#!/usr/bin/env bash
set -euo pipefail

# Convert individual photorealistic embroidery PNGs placed in ./raw-assets/
# into clean transparent, mobile-optimized WebP assets in ./public/assets/
#
# Supported files in ./raw-assets/:
#   - curtains-valance.png       (white bg auto-removed -> curtains-valance.webp)
#   - curtains-closed-left.png   (white bg auto-removed -> curtains-closed-left.webp)
#   - curtains-closed-right.png  (white bg auto-removed -> curtains-closed-right.webp)
#   - curtains-open-left.png     (white bg auto-removed -> curtains-open-left.webp)
#   - curtains-open-right.png    (white bg auto-removed -> curtains-open-right.webp)
#     * Tip: If you only place curtains-open-left.png (without right), this script
#       automatically mirrors it into a 100% symmetrical curtains-open-right.webp!
#     * Same for curtains-closed-left.png -> curtains-closed-right.webp!

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
RAW_DIR="./raw-assets"
OUT_DIR="./public/assets"
TMP_DIR="./.tmp-custom"

mkdir -p "$OUT_DIR" "$TMP_DIR"

if [ ! -d "$RAW_DIR" ]; then
  echo "Create ./raw-assets/ and place your PNG files there first."
  exit 1
fi

remove_white_bg() {
  local src="$1"
  local dst_png="$2"
  local max_w="$3"
  local w h
  w=$(magick identify -format "%w" "$src")
  h=$(magick identify -format "%h" "$src")
  magick "$src" -alpha set -fuzz 7% -fill none \
    -draw "color 2,$((h-2)) floodfill" \
    -draw "color $((w-2)),$((h-2)) floodfill" \
    -draw "color $((w/2)),$((h-2)) floodfill" \
    -draw "color 2,2 floodfill" \
    -draw "color $((w-2)),2 floodfill" \
    -channel A -blur 0x0.6 -level 18%,86% +channel \
    -trim +repage -resize "${max_w}x>" "$dst_png"
}

if [ -f "$RAW_DIR/curtains-valance.png" ]; then
  remove_white_bg "$RAW_DIR/curtains-valance.png" "$TMP_DIR/valance.png" 900
  cwebp -q 88 -m 6 -alpha_q 96 "$TMP_DIR/valance.png" -o "$OUT_DIR/curtains-valance.webp" >/dev/null
  echo "Optimized curtains-valance.webp (transparent background)"
fi

if [ -f "$RAW_DIR/curtains-closed-left.png" ]; then
  remove_white_bg "$RAW_DIR/curtains-closed-left.png" "$TMP_DIR/cc-left.png" 460
  cwebp -q 88 -m 6 -alpha_q 96 "$TMP_DIR/cc-left.png" -o "$OUT_DIR/curtains-closed-left.webp" >/dev/null
  echo "Optimized curtains-closed-left.webp"
  if [ ! -f "$RAW_DIR/curtains-closed-right.png" ]; then
    magick "$TMP_DIR/cc-left.png" -flop "$TMP_DIR/cc-right.png"
    cwebp -q 88 -m 6 -alpha_q 96 "$TMP_DIR/cc-right.png" -o "$OUT_DIR/curtains-closed-right.webp" >/dev/null
    echo "Auto-mirrored curtains-closed-right.webp for 100% symmetry"
  fi
fi

if [ -f "$RAW_DIR/curtains-closed-right.png" ]; then
  remove_white_bg "$RAW_DIR/curtains-closed-right.png" "$TMP_DIR/cc-right.png" 460
  cwebp -q 88 -m 6 -alpha_q 96 "$TMP_DIR/cc-right.png" -o "$OUT_DIR/curtains-closed-right.webp" >/dev/null
  echo "Optimized curtains-closed-right.webp"
fi

if [ -f "$RAW_DIR/curtains-open-left.png" ]; then
  remove_white_bg "$RAW_DIR/curtains-open-left.png" "$TMP_DIR/co-left.png" 440
  cwebp -q 88 -m 6 -alpha_q 96 "$TMP_DIR/co-left.png" -o "$OUT_DIR/curtains-open-left.webp" >/dev/null
  echo "Optimized curtains-open-left.webp"
  if [ ! -f "$RAW_DIR/curtains-open-right.png" ]; then
    magick "$TMP_DIR/co-left.png" -flop "$TMP_DIR/co-right.png"
    cwebp -q 88 -m 6 -alpha_q 96 "$TMP_DIR/co-right.png" -o "$OUT_DIR/curtains-open-right.webp" >/dev/null
    echo "Auto-mirrored curtains-open-right.webp for 100% symmetry"
  fi
fi

if [ -f "$RAW_DIR/curtains-open-right.png" ]; then
  remove_white_bg "$RAW_DIR/curtains-open-right.png" "$TMP_DIR/co-right.png" 440
  cwebp -q 88 -m 6 -alpha_q 96 "$TMP_DIR/co-right.png" -o "$OUT_DIR/curtains-open-right.webp" >/dev/null
  echo "Optimized curtains-open-right.webp"
fi

rm -rf "$TMP_DIR"
echo "All curtain WebP assets optimized with transparent backgrounds!"
