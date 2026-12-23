<p align="center">
  <img src="assets/icon-256.png" width="96" alt="Prism Suite icon" />
</p>

<h1 align="center">Prism Suite · dsh-prism-suite</h1>

<p align="center">
  <strong>All-in-one optical theme & pixel companions for DeepSeek Harness (Zero deps · MIT)</strong>
</p>

<p align="center">
  <a href="README.md">中文</a> | English
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-v1.3.3-c084fc" alt="version" />
  <img src="https://img.shields.io/badge/license-MIT-34d399" alt="license" />
  <img src="https://img.shields.io/badge/deps-0-a78bfa" alt="zero deps" />
  <img src="https://img.shields.io/badge/DeepSeek%20Harness-0.2.x-4d6bfe" alt="dsh" />
</p>

**Prism Suite (`dsh-prism-suite`)** bundles **`dsh-prism-theme`** and **`dsh-pixel-companions`** into one zero-dependency plugin: four light/dark optical palettes, the ASCII ripple matrix, horizon aurora, prism rim glow, flowing crystal effort slider, hero hover glitch, and 4 interactive pixel companions with seasonal decor, props, emotions, skits, and 12 session reactions.

<p align="center">
  <img src="docs/images/suite-hero.png" width="100%" alt="Prism Suite hero screenshot" />
</p>

## Choose the Right Package

| Repository / Plugin ID | Contents | Best For |
| :--- | :--- | :--- |
| **[`dsh-prism-suite`](https://github.com/Knight-wb/dsh-prism-suite)** (this repo) | Optical theme + pixel companions (3-tab drawer) | One-step install for the complete experience |
| **[`dsh-prism-theme`](https://github.com/Knight-wb/dsh-prism-theme)** | Pure optical theme (no companions) | Optics only, or independent updates |
| **[`dsh-pixel-companions`](https://github.com/Knight-wb/dsh-pixel-companions)** | Pure pixel companions (zero theme overrides) | Native DSH look + 4 playful pets |

## Optical Theme Highlights

<p align="center">
  <img src="docs/images/optics-demo.gif" width="88%" alt="ASCII ripple and horizon aurora demo" />
</p>

<p align="center">
  <img src="docs/images/palettes-grid.png" width="100%" alt="Four optical palettes" />
</p>

<p align="center">
  <img src="docs/images/optics-closeup.png" width="100%" alt="Optical modules close-up" />
</p>

## Pixel Companions Highlights

<p align="center">
  <img src="docs/images/pets-roster.png" width="100%" alt="4 Pixel Companions Roster" />
</p>

<p align="center">
  <img src="docs/images/pets-actions.gif" width="84%" alt="Pixel companions animation" />
</p>

<p align="center">
  <img src="docs/images/pets-tricks-live.png" width="100%" alt="Stack tower and flight showcase" />
</p>

<p align="center">
  <img src="docs/images/pets-props.png" width="100%" alt="Situational props gallery" />
</p>

<p align="center">
  <img src="docs/images/pets-emotions.png" width="100%" alt="Emotions and skits" />
</p>

<p align="center">
  <img src="docs/images/pets-seasons-styles.png" width="100%" alt="Seasonal decor and styles" />
</p>

- **11 Playground Tricks** (strict 1-2-3-4 stack tower, flight, rainbow party, conga, high-five, bubble ring, somersault, sleep/wake, carnival) + hidden easter eggs (5-click zoomies, double-click signatures, fling dizzy stars, parachute auto-glide, Konami code `↑↑↓↓←→←→BA`).
- **7 Props**, **5 Emotions**, **5 Skits**, **12 Session Reactions**, and **3 Seasonal Themes × 2 Art Styles** (`Pixel` / `Painted`).

## Unified Settings Drawer & Floating Pill

<p align="center">
  <img src="docs/images/suite-settings-panel.png" width="380" alt="Prism Suite settings panel" />
</p>

3 tabs (**Appearance / Engine / Companions**), 7 independent module toggles, quiet mode by default, `60%–220%` scale slider, and a **draggable floating pill** (toggleable in Settings; fallback shortcut **`Alt + Shift + P`**).

## Installation

```sh
# Via DSH CLI (recommended)
dsh plugin --profile web add github:Knight-wb/dsh-prism-suite

# Or install the prebuilt .tgz from GitHub Releases
dsh plugin --profile web add ./dsh-prism-suite-1.3.3.tgz
```

Restart `dsh web` and hard-refresh (`Ctrl + Shift + R`).

## License & Credits

- **MIT License** — see [LICENSE](./LICENSE), [NOTICE](./NOTICE), and [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
- Zero runtime dependencies and zero GPL-3.0 code.
- Baseline: [xzjhhh/dsh-obsidian-prism](https://github.com/xzjhhh/dsh-obsidian-prism) (v1.1.0, MIT).
- Inspiration: [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) (`@RMvdesi` / Bilibili `@泷MvI-ng`), [wp3171216237/dsh-TUI](https://github.com/wp3171216237/dsh-TUI) (MIT), and [claudenoshujin/claude-web](https://github.com/claudenoshujin/claude-web).
