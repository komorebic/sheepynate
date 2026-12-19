#!/usr/bin/env bash
set -euo pipefail

rm -rf dist
mkdir -p dist
cp index.html wallpaper.jpg dist/
cp -a icons dist/
cp -a games dist/
printf '{"version":1,"include":["/manus-storage/public/*"],"exclude":[]}' > dist/_routes.json

test -s dist/index.html
test -s dist/wallpaper.jpg
test "$(find dist/icons -maxdepth 1 -name '*.webp' | wc -l)" -eq 12
