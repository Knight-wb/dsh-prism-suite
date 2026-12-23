# Changelog

## 1.2.0 — DSH Custom Edition (MIT Clean-Room Release)

### License & Attribution
- Removed the GPL-3.0-only `agy-mascot-rig.js` and `mascot-styles.js` prototype files so the entire plugin and `lib/client.js` bundle remain **100% MIT-licensed**.
- Added `NOTICE`, `THIRD_PARTY_NOTICES.md`, `CHANGELOG.md`, and an in-UI **About & Open-Source Credits** card in both React and DOM settings panels (plus Prism Dock footer attribution) honoring:
  - Baseline: [`xzjhhh/dsh-obsidian-prism`](https://github.com/xzjhhh/dsh-obsidian-prism) (MIT)
  - Inspiration: [`RMvdesi/obsidian-prism`](https://github.com/RMvdesi/obsidian-prism) (`@RMvdesi` / Bilibili `@泷MvI-ng`)

### Clean-Room Pixel Companion Stage (`src/engines/pixel-companions-art.js` & `src/engines/whale-companions.js`)
- Redesigned 4 original chunky soft-shaded `3px` pixel companions (zero harsh black outlines, 100% opaque above `horizon-aurora` at `z-index: 24`):
  - **星鲸 (Starwhale, `whale-chan`)**
  - **珊瑚蟹 (Coral Crab, `coral-crab`)**
  - **奶泡小鲸 (Bubble Mini, `mini-whale`)**
  - **钳钳小蟹 (Pinch Mini, `mini-crab`)**
- Added full locomotion & expression suite: `idle`, `blink`, `walk`/`scuttle`, `run` (zoomies), `hop`, `fly` (anti-gravity prism hover), `spout` (whale fountain), `snip` (crab spark snap), `wave` (pointer greeting), `sleep` (floating `Z z`), `drag`, `dizzy` (upside-down/stars after fast fling), `dance` (party shuffle + musical notes), and `piggyback` riding.
- Added built-in 2D particle VFX canvas (`bubbles`, `drops`, `sparks`, `puffs`, `confetti`, `glyphs`, `speedlines`).
- Added Easter eggs: rapid-click Zoomies combo (5+ clicks), double-click signature tricks (Rainbow Breach / Backflip Spin-Snap / Bubble Hover / Mini Turbo), drag-fling dizzy stars, 4-tall Rainbow Aurora tower (`5.0s`), typing reaction (`陪写模式`), Konami code (`↑↑↓↓←→←→BA`) Prism Carnival, and time-of-day greetings (night owl & morning).
- Added interactive **Companion Playground** strip (`逗一逗` / `齐飞` / `彩虹派对` / `叠高高` / `晚安/唤醒` / `大狂欢`) in Settings & Prism Dock.

### DSH Integration (Carried from Local 1.1.0 Customization)
- DSH theme attribute observer (`data-ds-theme-source`, `data-ds-dark-theme`, `data-ds-light-theme`).
- Floating right-edge **Prism Dock** (`Alt+Shift+P`, resizable `320–620px`) with container-query density rules.
- Full-viewport top atmosphere wash & wider soft composer halo across all four palettes.
