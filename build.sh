#!/usr/bin/env bash
set -euo pipefail

rm -rf dist
mkdir -p dist
cp index.html wallpaper.jpg dist/
cp -a games dist/
printf '{"version":1,"include":["/manus-storage/public/*"],"exclude":[]}' > dist/_routes.json

test -s dist/index.html
test -s dist/wallpaper.jpg
