# MathArcade launcher

This repository is the source for the public launcher planned for `https://sheepynate.pages.dev`.

## Editing and deployment

Edit `index.html`, `wallpaper.jpg`, or the relevant files under `games/`, then commit and push to `main`. The Cloudflare Pages project is configured for the repository's `main` branch with `bash build.sh` as the build command and `dist` as the output directory. Git pushes will publish updates after the Pages project is connected.

## Large game assets

Large files are kept out of Git history and attached to the public GitHub Release tagged `assets-v1`. The existing game pages continue requesting `/manus-storage/public/<filename>`. A Pages Function at `functions/manus-storage/public/[asset].js` proxies only an explicit allowlist to the matching release asset, forwards byte ranges, and adds same-origin CORS headers. `functions/_asset-names.js` is the allowlist; it must be updated when release assets change.

`build.sh` emits `_routes.json` so Pages Functions run only for `/manus-storage/public/*` requests; ordinary static page and game-file requests remain static assets.

The migration design uses Cloudflare Pages/Functions Free and GitHub Releases. It does not use R2 or configure a paid Cloudflare service. Cloudflare Functions have a daily free request allowance, so unusually high traffic could reach the free limit.
