import { NON_CHAT_VIEW_ATTR, clearNonChatViewAttribute } from '../core/view-guard.js';

export const THEME_STYLE_ID = 'dsh-obsidian-prism-theme';

// Stage 3 atmosphere tokens: a full-viewport top wash painted on the opaque
// backdrop (body + main/centerCol) so the upper page never reads as dead black
// in dark mode. Ambient canvases (z-index 0) still paint above this backdrop.
// Alphas scale with ambientIntensity; at 0 (silent preset) the wash is omitted.
export const TOP_WASH_TOKENS = Object.freeze({
  obsidian: Object.freeze({ head: [96, 165, 250], mid: [124, 156, 255], base: [16, 18, 24], alphaHead: 0.17, alphaMid: 0.08 }),
  warm: Object.freeze({ head: [245, 158, 11], mid: [229, 169, 92], base: [21, 20, 19], alphaHead: 0.15, alphaMid: 0.07 }),
  crystal: Object.freeze({ head: [37, 99, 235], mid: [2, 132, 199], base: [246, 249, 253], alphaHead: 0.07, alphaMid: 0.035 }),
  alabaster: Object.freeze({ head: [180, 83, 9], mid: [217, 119, 6], base: [246, 243, 235], alphaHead: 0.06, alphaMid: 0.03 }),
});

export function getTopWash(palette, intensity = 1) {
  const id = palette?.id ?? (palette?.isDark ? 'obsidian' : 'crystal');
  const t = TOP_WASH_TOKENS[id] ?? TOP_WASH_TOKENS.crystal;
  const k = Math.min(1, Math.max(0, Number.isFinite(intensity) ? intensity : 1));
  if (k <= 0.001) return '';
  const [hr, hg, hb] = t.head;
  const [mr, mg, mb] = t.mid;
  const [br, bg, bb] = t.base;
  const a0 = (t.alphaHead * k).toFixed(4);
  const a1 = (t.alphaMid * k).toFixed(4);
  return `radial-gradient(ellipse 120% 58% at 50% -6%, rgba(${hr}, ${hg}, ${hb}, ${a0}) 0%, rgba(${mr}, ${mg}, ${mb}, ${a1}) 38%, rgba(${br}, ${bg}, ${bb}, 0) 74%)`;
}

const ROOT_ATTRS = Object.freeze({
  palette: 'data-dsh-prism-palette',
  dark: 'data-dsh-prism-dark',
  accent: 'data-dsh-prism-accent',
});

export function buildThemeCss(palette, accentTokens, config = {}) {
  if (!palette || config?.modules?.themeStyles === false) {
    return '';
  }

  const accentPrimary = accentTokens?.primary ?? palette.accentHex;
  const accentSecondary = accentTokens?.secondary ?? palette.accentHex;
  const accentGlow = accentTokens?.glow ?? 'rgba(124, 156, 255, 0.25)';
  const selectionBg =
    accentTokens?.selectionBg ??
    (palette.isDark ? 'rgba(124, 156, 255, 0.28)' : 'rgba(37, 99, 235, 0.18)');
  const intensity =
    typeof config?.ambientIntensity === 'number' && Number.isFinite(config.ambientIntensity)
      ? Math.min(1, Math.max(0, config.ambientIntensity))
      : 0.85;
  const thumb =
    palette.scrollbarThumb ??
    (palette.isDark ? 'rgba(232, 236, 244, 0.18)' : 'rgba(24, 33, 47, 0.18)');
  const thumbHover =
    palette.scrollbarThumbHover ??
    (palette.isDark ? 'rgba(232, 236, 244, 0.32)' : 'rgba(24, 33, 47, 0.32)');
  const composerShadow = palette.isDark
    ? '0 12px 34px rgba(0, 0, 0, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 0 0 1px rgba(255, 255, 255, 0.03)'
    : '0 8px 28px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)';

  const fontPreset = config?.fontPreset ?? 'default';
  const SANS_STACK = `"Anthropic Sans", "Anthropic Sans Web", "PingFang SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, sans-serif`;
  const SERIF_STACK = `"Anthropic Serif", "Anthropic Serif Web", "Noto Serif SC", "Songti SC", Georgia, serif`;
  const MONO_STACK = `"Anthropic Mono", "Anthropic Mono Web", "JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace`;
  const uiFontStack = fontPreset === 'claude-serif' ? SERIF_STACK : SANS_STACK;
  const chatFontStack = fontPreset === 'claude-sans' ? SANS_STACK : SERIF_STACK;
  const fontRules =
    fontPreset === 'claude-agy' || fontPreset === 'claude-sans' || fontPreset === 'claude-serif'
      ? [
          ``,
          `/* Claude font preset (${fontPreset}) — overrides DSH body font tokens & markdown reply typography */`,
          `:root[${ROOT_ATTRS.palette}],`,
          `:root[${ROOT_ATTRS.palette}] body,`,
          `:root[${ROOT_ATTRS.palette}] body[data-ds-dark-theme] {`,
          `  --dsh-font-family-text: ${uiFontStack} !important;`,
          `  --dsh-font-family-text-default: ${uiFontStack} !important;`,
          `  --dsw-font-family: ${uiFontStack} !important;`,
          `  --dsh-font-family-code: ${MONO_STACK} !important;`,
          `  --dsh-font-family-code-default: ${MONO_STACK} !important;`,
          `  --ds-font-family-code: ${MONO_STACK} !important;`,
          `}`,
          `:root[${ROOT_ATTRS.palette}] body,`,
          `:root[${ROOT_ATTRS.palette}] button,`,
          `:root[${ROOT_ATTRS.palette}] input,`,
          `:root[${ROOT_ATTRS.palette}] textarea {`,
          `  font-family: ${uiFontStack} !important;`,
          `}`,
          `:root[${ROOT_ATTRS.palette}] [data-chat-flow],`,
          `:root[${ROOT_ATTRS.palette}] [data-chat-turn],`,
          `:root[${ROOT_ATTRS.palette}] [data-chat-turn] :is(p, li, blockquote, td, th, h1, h2, h3, h4, h5, h6, strong, em, span, div):not(code):not(pre):not(kbd):not(samp):not([class*="codeBlock"] *):not([class*="shiki"] *) {`,
          `  --dsw-font-family: ${chatFontStack} !important;`,
          `  font-family: ${chatFontStack} !important;`,
          `}`,
          `:root[${ROOT_ATTRS.palette}] code,`,
          `:root[${ROOT_ATTRS.palette}] pre,`,
          `:root[${ROOT_ATTRS.palette}] kbd,`,
          `:root[${ROOT_ATTRS.palette}] samp,`,
          `:root[${ROOT_ATTRS.palette}] [class*="codeBlock"] code,`,
          `:root[${ROOT_ATTRS.palette}] [class*="shiki"] {`,
          `  font-family: ${MONO_STACK} !important;`,
          `  font-variant-ligatures: contextual;`,
          `}`,
        ]
      : [];

  const topWash = getTopWash(palette, intensity);
  const topWashLines = topWash
    ? [
        `  background-image: ${topWash};`,
        `  background-repeat: no-repeat;`,
      ]
    : [];

  return [
    `:root[${ROOT_ATTRS.palette}],`,
    `:root[${ROOT_ATTRS.palette}] body,`,
    `:root[${ROOT_ATTRS.palette}] body[data-ds-dark-theme] {`,
    `  --dsh-prism-sidebar: ${palette.sidebar};`,
    `  --dsh-prism-canvas: ${palette.canvas};`,
    `  --dsh-prism-surface: ${palette.surface};`,
    `  --dsh-prism-ink: ${palette.ink};`,
    `  --dsh-prism-ink-muted: ${palette.inkMuted ?? palette.ink};`,
    `  --dsh-prism-accent: ${accentPrimary};`,
    `  --dsh-prism-accent-secondary: ${accentSecondary};`,
    `  --dsh-prism-accent-glow: ${accentGlow};`,
    `  --dsh-prism-border: ${palette.borderCss};`,
    `  --dsh-prism-composer-bg: ${palette.composerBg};`,
    `  --dsh-prism-selection-bg: ${selectionBg};`,
    `  --dsh-prism-scrollbar-thumb: ${thumb};`,
    `  --dsh-prism-scrollbar-thumb-hover: ${thumbHover};`,
    `  --dsh-prism-intensity: ${intensity};`,
    `  --dsw-specific-sidebar-fill: var(--dsh-prism-sidebar);`,
    `  --dsw-alias-bg-base: var(--dsh-prism-canvas);`,
    `  --dsw-alias-bg-layer-1: var(--dsh-prism-surface);`,
    `  --dsw-alias-bg-layer-2: color-mix(in srgb, var(--dsh-prism-surface) 92%, var(--dsh-prism-ink) 4%);`,
    `  --dsw-alias-bg-layer-3: color-mix(in srgb, var(--dsh-prism-surface) 84%, var(--dsh-prism-ink) 8%);`,
    `  --dsw-alias-bg-module-platform: color-mix(in srgb, var(--dsh-prism-surface) 88%, var(--dsh-prism-canvas));`,
    `  --dsw-alias-bg-overlay: var(--dsh-prism-surface);`,
    `  --dsw-specific-input-major: var(--dsh-prism-composer-bg);`,
    `  --dsw-specific-bubble: ${palette.isDark ? 'color-mix(in srgb, var(--dsh-prism-surface) 90%, rgba(255, 255, 255, 0.06))' : 'color-mix(in srgb, var(--dsh-prism-accent) 10%, var(--dsh-prism-surface))'};`,
    `  --dsw-specific-menu: ${palette.isDark ? 'rgba(18, 19, 25, 0.94)' : 'rgba(252, 253, 255, 0.96)'};`,
    `  --dsw-specific-selector: var(--dsh-prism-surface);`,
    `  --dsw-alias-label-primary: var(--dsh-prism-ink);`,
    `  --dsw-alias-label-primary-dimmed: color-mix(in srgb, var(--dsh-prism-ink) 88%, transparent);`,
    `  --dsw-alias-label-primary-bluish: var(--dsh-prism-ink);`,
    `  --dsw-alias-label-secondary: var(--dsh-prism-ink-muted);`,
    `  --dsw-alias-label-tertiary: color-mix(in srgb, var(--dsh-prism-ink-muted) 82%, transparent);`,
    `  --dsw-alias-label-caption: color-mix(in srgb, var(--dsh-prism-ink-muted) 72%, transparent);`,
    `  --dsw-alias-border-l1: color-mix(in srgb, var(--dsh-prism-border) 68%, transparent);`,
    `  --dsw-alias-border-l2: var(--dsh-prism-border);`,
    `  --dsw-alias-border-l3: color-mix(in srgb, var(--dsh-prism-ink) 18%, transparent);`,
    `  --dsw-alias-border-l4: color-mix(in srgb, var(--dsh-prism-ink) 24%, transparent);`,
    `  --dsw-alias-interactive-bg-hover: ${palette.isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)'};`,
    `  --dsw-alias-interactive-bg-active: ${palette.isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.10)'};`,
    `  --dsw-alias-markdown-code-block: ${palette.isDark ? 'color-mix(in srgb, var(--dsh-prism-canvas) 82%, #000000)' : 'color-mix(in srgb, var(--dsh-prism-canvas) 92%, #0f172a 6%)'};`,
    `  --dsw-alias-markdown-inline-code: ${palette.isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(15, 23, 42, 0.07)'};`,
    `  --dsw-linear-gradient-think: linear-gradient(180deg, var(--dsh-prism-canvas) 20%, transparent 100%);`,
    `  --dsw-linear-think-select: linear-gradient(180deg, var(--dsh-prism-surface) 20%, transparent 100%);`,
    `  --dsh-windows-content-radius: 0px;`,
    `  color-scheme: ${palette.isDark ? 'dark' : 'light'};`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [data-windows-titlebar] [class*="frame"],`,
    `:root[${ROOT_ATTRS.palette}] [class*="frame"] {`,
    `  --dsh-windows-content-radius: 0px !important;`,
    `}`,
    '',
    `/* Universal stacking-layer architecture: keep root shell un-isolated so foreground chrome & views sit at z-index: 2 above z-index: 0 ambient canvases */`,
    `:root[${ROOT_ATTRS.palette}] [class*="root"][data-phase="hero"] {`,
    `  isolation: auto !important;`,
    `}`,
    '',
    `/* Gentle shell surfaces — intentionally avoids overriding native dialogs/modals or button contrast */`,
    `:root[${ROOT_ATTRS.palette}] body {`,
    `  background-color: var(--dsh-prism-canvas);`,
    ...topWashLines,
    `  color: var(--dsh-prism-ink);`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] aside,`,
    `:root[${ROOT_ATTRS.palette}] [data-sidebar],`,
    `:root[${ROOT_ATTRS.palette}] .dsh-sidebar,`,
    `:root[${ROOT_ATTRS.palette}] [class*="sidebarCol"],`,
    `:root[${ROOT_ATTRS.palette}] [class*="SidebarCol"] {`,
    `  position: relative;`,
    `  z-index: 2;`,
    `  background-color: var(--dsh-prism-sidebar);`,
    `  border-right: 1px solid var(--dsh-prism-border);`,
    `  border-color: var(--dsh-prism-border);`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [class*="header"],`,
    `:root[${ROOT_ATTRS.palette}] [data-conversation-tabs] {`,
    `  position: relative;`,
    `  z-index: 2;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] main,`,
    `:root[${ROOT_ATTRS.palette}] [class*="centerCol"],`,
    `:root[${ROOT_ATTRS.palette}] [data-workspace],`,
    `:root[${ROOT_ATTRS.palette}] [data-chat-canvas],`,
    `:root[${ROOT_ATTRS.palette}] .dsh-canvas {`,
    `  background-color: var(--dsh-prism-canvas);`,
    ...topWashLines,
    `  color: var(--dsh-prism-ink);`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [class*="centerCol"] > [class*="root"],`,
    `:root[${ROOT_ATTRS.palette}] [class*="centerCol"] header:not([data-dsh-prism-dock] *):not([role="dialog"] *):not([role="menu"] *),`,
    `:root[${ROOT_ATTRS.palette}] [class*="centerCol"] [class*="header"]:not([data-dsh-prism-dock] *):not([role="dialog"] *):not([role="menu"] *) {`,
    `  background: transparent !important;`,
    `  background-color: transparent !important;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [data-conversation-content],`,
    `:root[${ROOT_ATTRS.palette}] [data-conversation-region="chat"] {`,
    `  position: relative;`,
    `  z-index: 2;`,
    `  background: transparent !important;`,
    `  color: var(--dsh-prism-ink);`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [data-conversation-scroll] {`,
    `  background: transparent !important;`,
    `  color: var(--dsh-prism-ink);`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [class*="viewArea"] > :not([data-conversation-content]):not([data-conversation-region="chat"]),`,
    `:root[${ROOT_ATTRS.palette}] [data-plugin-panel] {`,
    `  position: relative;`,
    `  z-index: 2;`,
    `  background-color: var(--dsh-prism-canvas);`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [class*="centerCol"],`,
    `:root[${ROOT_ATTRS.palette}] main[data-workspace],`,
    `:root[${ROOT_ATTRS.palette}] [data-conversation-content] {`,
    `  border-top-left-radius: 0px !important;`,
    `  border-radius: 0px !important;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [class*="centerCol"],`,
    `:root[${ROOT_ATTRS.palette}] main[data-workspace] {`,
    `  border-top: 1px solid var(--dsh-prism-border);`,
    `  box-shadow: -1px 0 0 var(--dsh-prism-border);`,
    `}`,
    '',
    `/* Universal boundary: ONLY chat view shows composer seat, ambient layers, whales, and halo */`,
    `:root[${ROOT_ATTRS.palette}][${NON_CHAT_VIEW_ATTR}="true"] [data-composer-seat],`,
    `:root[${ROOT_ATTRS.palette}][${NON_CHAT_VIEW_ATTR}="true"] [data-dsh-prism-layer="horizon-aurora"],`,
    `:root[${ROOT_ATTRS.palette}][${NON_CHAT_VIEW_ATTR}="true"] [data-dsh-prism-layer="ripple-matrix"],`,
    `:root[${ROOT_ATTRS.palette}][${NON_CHAT_VIEW_ATTR}="true"] [data-dsh-whale-companions="stage"],`,
    `:root[${ROOT_ATTRS.palette}][${NON_CHAT_VIEW_ATTR}="true"] [data-dsh-prism-composer-halo] {`,
    `  display: none !important;`,
    `}`,
    '',
    `/* Home / Hero / Blank phase: keep composer seat transparent above ambient canvases */`,
    `:root[${ROOT_ATTRS.palette}] [data-phase="hero"] [data-composer-seat],`,
    `:root[${ROOT_ATTRS.palette}] [data-content-phase="hero"] [data-composer-seat],`,
    `:root[${ROOT_ATTRS.palette}] [data-phase="blank"] [data-composer-seat],`,
    `:root[${ROOT_ATTRS.palette}] [data-composer-seat]:has([data-dsh-prism-home-stage="true"]) {`,
    `  z-index: 2;`,
    `  background: transparent !important;`,
    `  box-shadow: none !important;`,
    `  border-color: transparent !important;`,
    `}`,
    '',
    `/* Active chat bottom breathing room: lift last message action bar (Copy/Like/Usage) strictly above pets & low corner decor (AGY-matched) */`,
    `:root[${ROOT_ATTRS.palette}] [data-phase="active"] [data-conversation-scroll],`,
    `:root[${ROOT_ATTRS.palette}] [data-content-phase="active"] [data-conversation-scroll] {`,
    `  scroll-padding-bottom: 148px !important;`,
    `}`,
    ``,
    `:root[${ROOT_ATTRS.palette}] [data-phase="active"] [data-chat-flow],`,
    `:root[${ROOT_ATTRS.palette}] [data-content-phase="active"] [data-chat-flow],`,
    `:root[${ROOT_ATTRS.palette}] [data-phase="active"] [data-conversation-scroll] > :not([data-composer-seat]):not([data-conversation-composer-overlay]),`,
    `:root[${ROOT_ATTRS.palette}] [data-content-phase="active"] [data-conversation-scroll] > :not([data-composer-seat]):not([data-conversation-composer-overlay]) {`,
    `  padding-bottom: 140px !important;`,
    `}`,
    ``,
    `/* Active Chat: sticky composer seat (z-index: 9) + full-width ::before linear-blur canvas mask below z-index: 10 horizon-aurora */`,
    `:root[${ROOT_ATTRS.palette}] [data-phase="active"] [data-composer-seat],`,
    `:root[${ROOT_ATTRS.palette}] [data-content-phase="active"] [data-composer-seat] {`,
    `  position: sticky;`,
    `  bottom: 0;`,
    `  z-index: 9;`,
    `  isolation: isolate;`,
    `  background: transparent !important;`,
    `  box-shadow: none !important;`,
    `  border-color: transparent !important;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [data-phase="active"] [data-composer-seat]::before,`,
    `:root[${ROOT_ATTRS.palette}] [data-content-phase="active"] [data-composer-seat]::before {`,
    `  content: "";`,
    `  position: absolute;`,
    `  inset: -36px 0 0 0;`,
    `  z-index: -1;`,
    `  pointer-events: none;`,
    `  background: linear-gradient(180deg, transparent 0px, color-mix(in srgb, var(--dsh-prism-canvas) 68%, transparent) 22px, color-mix(in srgb, var(--dsh-prism-canvas) 92%, transparent) 46px, var(--dsh-prism-canvas) 100%);`,
    `  backdrop-filter: blur(11px);`,
    `  -webkit-backdrop-filter: blur(11px);`,
    `  mask-image: linear-gradient(180deg, transparent 0px, rgba(0, 0, 0, 0.48) 18px, #000 44px, #000 100%);`,
    `  -webkit-mask-image: linear-gradient(180deg, transparent 0px, rgba(0, 0, 0, 0.48) 18px, #000 44px, #000 100%);`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [data-composer-card],`,
    `:root[${ROOT_ATTRS.palette}] [data-composer-box],`,
    `:root[${ROOT_ATTRS.palette}] .dsh-composer {`,
    `  position: relative;`,
    `  z-index: 2;`,
    `  background: var(--dsh-prism-composer-bg) !important;`,
    `  background-color: var(--dsh-prism-composer-bg) !important;`,
    `  color: var(--dsh-prism-ink) !important;`,
    `  border-color: var(--dsh-prism-border);`,
    `  box-shadow: ${composerShadow};`,
    `  transition: border-color 180ms ease, box-shadow 220ms ease, background-color 180ms ease;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [data-composer-card]:focus-within,`,
    `:root[${ROOT_ATTRS.palette}] [data-composer-box]:focus-within,`,
    `:root[${ROOT_ATTRS.palette}] .dsh-composer:focus-within {`,
    `  border-color: var(--dsh-prism-accent);`,
    `}`,
    '',
    `/* Subtle optical scrollbars */`,
    `:root[${ROOT_ATTRS.palette}] * {`,
    `  scrollbar-color: var(--dsh-prism-scrollbar-thumb) transparent;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] ::-webkit-scrollbar {`,
    `  width: 7px;`,
    `  height: 7px;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] ::-webkit-scrollbar-track {`,
    `  background: transparent;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] ::-webkit-scrollbar-thumb {`,
    `  background: var(--dsh-prism-scrollbar-thumb);`,
    `  border-radius: 999px;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] ::-webkit-scrollbar-thumb:hover {`,
    `  background: var(--dsh-prism-scrollbar-thumb-hover);`,
    `}`,
    '',
    `/* Selection highlight */`,
    `:root[${ROOT_ATTRS.palette}] ::selection {`,
    `  background-color: var(--dsh-prism-selection-bg);`,
    `}`,
    '',
    `/* Elevated frosted Obsidian popovers & model selector menu (strictly above companion stage z-index: 24) */`,
    `:root[${ROOT_ATTRS.palette}] [role="menu"],`,
    `:root[${ROOT_ATTRS.palette}] [role="listbox"],`,
    `:root[${ROOT_ATTRS.palette}] [role="dialog"],`,
    `:root[${ROOT_ATTRS.palette}] [data-radix-popper-content-wrapper],`,
    `:root[${ROOT_ATTRS.palette}] [data-floating-ui-portal],`,
    `:root[${ROOT_ATTRS.palette}] [data-model-menu],`,
    `:root[${ROOT_ATTRS.palette}] .dsh-model-menu {`,
    `  z-index: 120 !important;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [role="menu"],`,
    `:root[${ROOT_ATTRS.palette}] [data-model-menu],`,
    `:root[${ROOT_ATTRS.palette}] .dsh-model-menu {`,
    `  background: color-mix(in srgb, var(--dsh-prism-surface) 92%, ${palette.isDark ? '#0B0B0F' : '#FFFFFF'}) !important;`,
    `  border: 1px solid ${palette.isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(15, 23, 42, 0.11)'} !important;`,
    `  border-radius: 14px !important;`,
    `  box-shadow: ${palette.isDark ? '0 18px 46px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.06)' : '0 14px 36px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.9)'} !important;`,
    `  backdrop-filter: blur(18px);`,
    `  -webkit-backdrop-filter: blur(18px);`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [role="menuitem"],`,
    `:root[${ROOT_ATTRS.palette}] [role="menuitemradio"],`,
    `:root[${ROOT_ATTRS.palette}] [role="option"],`,
    `:root[${ROOT_ATTRS.palette}] .model-option {`,
    `  border-radius: 9px !important;`,
    `  transition: background-color 140ms ease, color 140ms ease;`,
    `}`,
    '',
    `:root[${ROOT_ATTRS.palette}] [role="menuitem"]:hover,`,
    `:root[${ROOT_ATTRS.palette}] [role="menuitemradio"]:hover,`,
    `:root[${ROOT_ATTRS.palette}] [role="option"]:hover,`,
    `:root[${ROOT_ATTRS.palette}] [role="option"][aria-selected="true"],`,
    `:root[${ROOT_ATTRS.palette}] .model-option[data-selected="true"] {`,
    `  background: ${palette.isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(37, 99, 235, 0.09)'} !important;`,
    `}`,
    ...fontRules,
  ].join('\n');
}

export function mountThemeStyles(configStore, opts = {}) {
  const doc =
    'doc' in opts ? opts.doc : typeof document !== 'undefined' ? document : null;
  let disposed = false;
  let styleEl = null;
  let isSyncingHostAttr = false;
  let hostDarkBeforeOverride = Boolean(doc?.body?.hasAttribute?.('data-ds-dark-theme'));
  let lastThemeMode = null;

  function syncHostDarkAttr(themeMode) {
    const body = doc?.body;
    if (!body) return;
    isSyncingHostAttr = true;
    try {
      if (themeMode === 'auto') {
        if (lastThemeMode !== null && lastThemeMode !== 'auto') {
          if (hostDarkBeforeOverride) body.setAttribute?.('data-ds-dark-theme', '');
          else body.removeAttribute?.('data-ds-dark-theme');
        }
        hostDarkBeforeOverride = Boolean(body.hasAttribute?.('data-ds-dark-theme'));
      } else if (themeMode === 'dark') {
        if (lastThemeMode === null || lastThemeMode === 'auto') {
          hostDarkBeforeOverride = Boolean(body.hasAttribute?.('data-ds-dark-theme'));
        }
        if (!body.hasAttribute?.('data-ds-dark-theme')) {
          body.setAttribute?.('data-ds-dark-theme', '');
        }
      } else if (themeMode === 'light') {
        if (lastThemeMode === null || lastThemeMode === 'auto') {
          hostDarkBeforeOverride = Boolean(body.hasAttribute?.('data-ds-dark-theme'));
        }
        if (body.hasAttribute?.('data-ds-dark-theme')) {
          body.removeAttribute?.('data-ds-dark-theme');
        }
      }
      lastThemeMode = themeMode;
    } finally {
      isSyncingHostAttr = false;
    }
  }

  function restoreHostDarkAttr() {
    const body = doc?.body;
    if (!body || lastThemeMode === null || lastThemeMode === 'auto') return;
    isSyncingHostAttr = true;
    try {
      if (hostDarkBeforeOverride) body.setAttribute?.('data-ds-dark-theme', '');
      else body.removeAttribute?.('data-ds-dark-theme');
      lastThemeMode = 'auto';
    } finally {
      isSyncingHostAttr = false;
    }
  }

  function clearDom() {
    if (!doc) return;
    const existing = styleEl ?? doc.getElementById?.(THEME_STYLE_ID) ?? null;
    if (existing) {
      if (typeof existing.remove === 'function') {
        existing.remove();
      } else if (existing.parentNode && typeof existing.parentNode.removeChild === 'function') {
        existing.parentNode.removeChild(existing);
      }
    }
    styleEl = null;

    const root = doc.documentElement;
    if (root && typeof root.removeAttribute === 'function') {
      root.removeAttribute(ROOT_ATTRS.palette);
      root.removeAttribute(ROOT_ATTRS.dark);
      root.removeAttribute(ROOT_ATTRS.accent);
    }
    restoreHostDarkAttr();
    clearNonChatViewAttribute(doc);
  }

  function update() {
    if (disposed || !doc) return;
    const cfg = configStore.get();
    if (!cfg.modules?.themeStyles) {
      clearDom();
      return;
    }

    const palette = configStore.getActivePalette();
    const accentTokens = configStore.getAccentTokens();
    const isDark = configStore.resolveDark();
    const css = buildThemeCss(palette, accentTokens, cfg);

    syncHostDarkAttr(cfg.themeMode);

    const root = doc.documentElement;
    if (root && typeof root.setAttribute === 'function') {
      root.setAttribute(ROOT_ATTRS.palette, palette.id ?? (isDark ? cfg.darkPalette : cfg.lightPalette));
      root.setAttribute(ROOT_ATTRS.dark, String(Boolean(isDark)));
      root.setAttribute(ROOT_ATTRS.accent, accentTokens.id ?? cfg.accent);
    }

    if (!styleEl || !styleEl.parentNode) {
      const existing = doc.getElementById?.(THEME_STYLE_ID) ?? null;
      if (existing) {
        styleEl = existing;
      } else if (doc.head && typeof doc.createElement === 'function') {
        styleEl = doc.createElement('style');
        styleEl.id = THEME_STYLE_ID;
        doc.head.appendChild(styleEl);
      }
    }

    if (styleEl) {
      styleEl.textContent = css;
    }
  }

  const unsubscribe =
    typeof configStore?.subscribe === 'function' ? configStore.subscribe(() => update()) : () => {};

  update();

  function dispose() {
    if (disposed) return;
    disposed = true;
    unsubscribe();
    clearDom();
  }

  return {
    update,
    dispose,
    isSyncingHostDark: () => isSyncingHostAttr,
    recordExternalHostDark: (darkFlag) => {
      hostDarkBeforeOverride = Boolean(darkFlag);
    },
  };
}
