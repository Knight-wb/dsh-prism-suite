import { PALETTES, ACCENTS } from '../core/config.js';

export const SETTINGS_STYLE_ID = 'dsh-obsidian-prism-settings-style';

const MAIN_TABS = Object.freeze([
  { id: 'appearance', label: '外观' },
  { id: 'modules', label: '引擎' },
  { id: 'companions', label: '桌宠' },
]);

const THEME_MODES = Object.freeze([
  { id: 'auto', label: '跟随宿主' },
  { id: 'dark', label: '深色' },
  { id: 'light', label: '浅色' },
]);

const DARK_PALETTES = Object.freeze(['obsidian', 'warm']);
const LIGHT_PALETTES = Object.freeze(['crystal', 'alabaster']);

const ACCENT_OPTIONS = Object.freeze([
  { id: 'default', label: '棱镜光谱' },
  { id: 'cobalt', label: '钴蓝' },
  { id: 'iris', label: '鸢尾紫' },
  { id: 'amber', label: '琥珀金' },
  { id: 'mono', label: '纯银单色' },
]);

const PRESET_OPTIONS = Object.freeze([
  { id: 'full', label: '完整光效', hint: '全效果 · 85%' },
  { id: 'focus', label: '专注编码', hint: '关闭涟漪 · 55%' },
  { id: 'silent', label: '静默省电', hint: '纯色板 · 0fps' },
]);

const MODULE_OPTIONS = Object.freeze([
  { key: 'rippleMatrix', label: '字符涟漪矩阵', desc: '波动网格与漂浮星云' },
  { key: 'prismRim', label: '追光棱镜边框', desc: '近场光谱描边与镜面微光' },
  { key: 'horizonAurora', label: '底部地平线极光', desc: '极光帷幕与流式抬升' },
  { key: 'crystalSlider', label: '水晶流光推理滑块', desc: '底部触发流光与星尘轨道' },
  { key: 'whaleCompanions', label: '像素桌宠', desc: '物理互动、叠高高与季节装饰' },
  { key: 'homeStage', label: '首页布局与柔光', desc: '标题上移柔光纱与底部光晕' },
  { key: 'themeStyles', label: '主题配色', desc: '四套光学色板与滚条变量' },
]);

const SEASONAL_OPTIONS = Object.freeze([
  { id: 'auto', label: '自动' },
  { id: 'off', label: '关闭' },
  { id: 'christmas', label: '圣诞' },
  { id: 'newyear', label: '元旦' },
  { id: 'spring', label: '春节' },
]);

const DECOR_STYLE_OPTIONS = Object.freeze([
  { id: 'pixel', label: '精绘像素' },
  { id: 'painted', label: '柔光手绘' },
]);

const FONT_PRESET_OPTIONS = Object.freeze([
  { id: 'default', label: '宿主默认', title: '保留 DeepSeek Harness 原生字体' },
  { id: 'claude-agy', label: 'Claude 混排', title: 'UI 无衬线 + 回复衬线（Anthropic）' },
  { id: 'claude-sans', label: 'Claude 无衬线', title: '全局 Anthropic Sans' },
  { id: 'claude-serif', label: 'Claude 衬线', title: '全局 Anthropic Serif' },
]);

const PLAYGROUND_ACTIONS = Object.freeze([
  { id: 'poke', label: '逗' },
  { id: 'flight', label: '飞' },
  { id: 'rainbow', label: '彩虹' },
  { id: 'stack', label: '叠塔' },
  { id: 'unstack', label: '解散' },
  { id: 'conga', label: '游行' },
  { id: 'highFive', label: '击掌' },
  { id: 'bubbleRing', label: '泡泡圈' },
  { id: 'somersault', label: '空翻' },
  { id: 'sleep', label: '睡/醒' },
  { id: 'carnival', label: '狂欢' },
]);

const THEATER_ACTIONS = Object.freeze([
  { id: 'emo:tantrum', label: '气鼓鼓' },
  { id: 'emo:shy', label: '害羞' },
  { id: 'emo:stretch', label: '伸懒腰' },
  { id: 'emo:shock', label: '震惊' },
  { id: 'emo:smug', label: '炫耀' },
  { id: 'skit:tail-pinch', label: '蟹夹鲸尾' },
  { id: 'skit:bump-boop', label: '贴贴撞头' },
  { id: 'skit:mini-chase', label: '偷跑追逐' },
  { id: 'skit:toss-catch', label: '举高高' },
  { id: 'skit:gossip-huddle', label: '吃瓜吐槽' },
]);

const PROP_PREVIEW_ACTIONS = Object.freeze([
  { id: 'prop:parachute', label: '降落伞' },
  { id: 'prop:shades', label: '墨镜' },
  { id: 'prop:mug', label: '热饮' },
  { id: 'prop:jetpack', label: '冲刺' },
  { id: 'prop:paperPlane', label: '纸飞机' },
  { id: 'prop:glowstick', label: '荧光棒' },
  { id: 'prop:wand', label: '魔杖' },
  { id: 'prop:none', label: '清空' },
]);

const SESSION_EVENT_ACTIONS = Object.freeze([
  { id: 'ev:session-start', label: '开始' },
  { id: 'ev:thinking', label: '思考' },
  { id: 'ev:streaming', label: '输出' },
  { id: 'ev:tool-call', label: '工具' },
  { id: 'ev:composer-send', label: '发送' },
  { id: 'ev:session-end', label: '完成' },
  { id: 'ev:session-abort', label: '中断' },
  { id: 'ev:session-error', label: '报错' },
  { id: 'ev:session-new', label: '新建' },
  { id: 'ev:session-switch', label: '切换' },
  { id: 'ev:long-reply', label: '长文' },
  { id: 'ev:rate-limit', label: '限流' },
]);

const ACTION_TABS = Object.freeze([
  { id: 'tricks', label: '花样', items: PLAYGROUND_ACTIONS },
  { id: 'theater', label: '剧场', items: THEATER_ACTIONS },
  { id: 'props', label: '道具', items: PROP_PREVIEW_ACTIONS },
  { id: 'events', label: '会话', items: SESSION_EVENT_ACTIONS },
]);

const ABOUT_TITLE = '棱镜主题套件';
const ABOUT_VERSION = 'v1.3.3';
const ABOUT_GITHUB_URL = 'https://github.com/Knight-wb';

const SETTINGS_CSS = `
.dsh-prism-settings {
  --psp-bg: rgba(16, 18, 26, 0.90);
  --psp-card: rgba(255, 255, 255, 0.04);
  --psp-card-hover: rgba(255, 255, 255, 0.075);
  --psp-border: rgba(232, 236, 244, 0.09);
  --psp-border-strong: rgba(232, 236, 244, 0.20);
  --psp-ink: #EDF0F7;
  --psp-muted: #93A0B8;
  --psp-accent: var(--dsh-prism-accent, #7C9CFF);
  --psp-accent-2: var(--dsh-prism-accent-secondary, #C084FC);
  --psp-accent-glow: var(--dsh-prism-accent-glow, rgba(124, 156, 255, 0.28));
  --psp-track: rgba(232, 236, 244, 0.14);
  --psp-status-bg: rgba(255, 255, 255, 0.03);
  --psp-ok: #34D399;
  --psp-sleep: #64748B;

  /* Density rhythm: shared 4px scale */
  --psp-space-1: 4px;
  --psp-space-2: 8px;
  --psp-space-3: 12px;
  --psp-space-4: 16px;
  --psp-radius-sm: 8px;
  --psp-radius-md: 10px;
  --psp-radius-lg: 16px;
  --psp-font-sm: 11px;
  --psp-font-md: 12px;
  --psp-line-sm: 16px;

  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  color: var(--psp-ink);
  background: var(--psp-bg);
  border: 1px solid var(--psp-border);
  border-radius: var(--psp-radius-lg);
  padding: var(--psp-space-4);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 680px;
  width: 100%;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(22px) saturate(1.3);
  -webkit-backdrop-filter: blur(22px) saturate(1.3);
}

.dsh-prism-settings[data-prism-panel-dark="false"] {
  --psp-bg: rgba(252, 253, 255, 0.94);
  --psp-card: rgba(15, 23, 42, 0.035);
  --psp-card-hover: rgba(15, 23, 42, 0.065);
  --psp-border: rgba(24, 33, 47, 0.10);
  --psp-border-strong: rgba(24, 33, 47, 0.20);
  --psp-ink: #172030;
  --psp-muted: #5B6B82;
  --psp-accent: var(--dsh-prism-accent, #2563EB);
  --psp-accent-2: var(--dsh-prism-accent-secondary, #7C3AED);
  --psp-accent-glow: var(--dsh-prism-accent-glow, rgba(37, 99, 235, 0.18));
  --psp-track: rgba(24, 33, 47, 0.14);
  --psp-status-bg: rgba(15, 23, 42, 0.03);
  --psp-ok: #059669;
  --psp-sleep: #64748B;
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.92);
}

.dsh-prism-settings *,
.dsh-prism-settings *::before,
.dsh-prism-settings *::after {
  box-sizing: border-box;
}

.dsh-prism-settings-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--psp-space-2);
  padding-bottom: 2px;
}

.dsh-prism-settings-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.dsh-prism-settings-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 650;
  letter-spacing: 0.01em;
  display: flex;
  align-items: center;
  gap: var(--psp-space-2);
  white-space: nowrap;
}

.dsh-prism-settings-gem {
  width: 9px;
  height: 9px;
  border-radius: 2.5px;
  transform: rotate(45deg);
  background: linear-gradient(135deg, var(--psp-accent), var(--psp-accent-2));
  box-shadow: 0 0 10px var(--psp-accent-glow);
  flex-shrink: 0;
}

.dsh-prism-badge {
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.2;
  padding: 4px 9px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--psp-accent) 28%, var(--psp-border));
  background: color-mix(in srgb, var(--psp-accent) 10%, var(--psp-card));
  color: var(--psp-ink);
  white-space: nowrap;
  flex-shrink: 0;
}

/* Primary 3-tab glass bar */
.dsh-prism-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 3px;
  padding: 3px;
  border-radius: 11px;
  background: var(--psp-card);
  border: 1px solid var(--psp-border);
}

.dsh-prism-tab-btn {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--psp-muted);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  padding: 7px 6px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
}

.dsh-prism-tab-btn:hover {
  color: var(--psp-ink);
  background: var(--psp-card-hover);
}

.dsh-prism-tab-btn[data-active="true"] {
  background: color-mix(in srgb, var(--psp-accent) 18%, var(--psp-card));
  border-color: color-mix(in srgb, var(--psp-accent) 44%, transparent);
  color: var(--psp-ink);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.16), 0 0 12px color-mix(in srgb, var(--psp-accent-glow) 60%, transparent);
}

.dsh-prism-tab-pane {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
}

.dsh-prism-settings[data-active-tab="appearance"] .dsh-prism-tab-pane:not([data-tab="appearance"]),
.dsh-prism-settings[data-active-tab="modules"] .dsh-prism-tab-pane:not([data-tab="modules"]),
.dsh-prism-settings[data-active-tab="companions"] .dsh-prism-tab-pane:not([data-tab="companions"]) {
  display: none;
}

.dsh-prism-section {
  display: flex;
  flex-direction: column;
  gap: var(--psp-space-2);
  min-width: 0;
}

.dsh-prism-card-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 12px;
  background: var(--psp-card);
  border: 1px solid var(--psp-border);
}

.dsh-prism-section-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

@media (max-width: 520px) {
  .dsh-prism-section-row {
    grid-template-columns: 1fr;
  }
}

.dsh-prism-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--psp-space-2);
  min-width: 0;
}

.dsh-prism-label {
  font-size: var(--psp-font-md);
  font-weight: 600;
  color: var(--psp-muted);
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.dsh-prism-value {
  font-size: 11.5px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  color: var(--psp-accent);
  white-space: nowrap;
  flex-shrink: 0;
}

.dsh-prism-segment {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--psp-space-1);
  padding: 3px;
  border-radius: var(--psp-radius-md);
  background: var(--psp-card);
  border: 1px solid var(--psp-border);
}

.dsh-prism-seg-btn {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--psp-muted);
  font-size: var(--psp-font-md);
  font-weight: 550;
  line-height: var(--psp-line-sm);
  padding: var(--psp-space-2) var(--psp-space-2);
  border-radius: var(--psp-radius-sm);
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.dsh-prism-seg-btn:hover {
  background: var(--psp-card-hover);
  color: var(--psp-ink);
}

.dsh-prism-seg-btn[data-active="true"] {
  background: color-mix(in srgb, var(--psp-accent) 16%, transparent);
  border-color: color-mix(in srgb, var(--psp-accent) 48%, transparent);
  color: var(--psp-ink);
  box-shadow: 0 0 14px color-mix(in srgb, var(--psp-accent-glow) 65%, transparent);
}

.dsh-prism-seg-hint {
  display: block;
  max-width: 100%;
  font-size: 10px;
  font-weight: 450;
  line-height: 13px;
  opacity: 0.72;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dsh-prism-seg-label {
  display: block;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dsh-prism-palette-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.dsh-prism-palette-btn {
  appearance: none;
  border: 1px solid var(--psp-border);
  background: var(--psp-card);
  color: var(--psp-ink);
  border-radius: 9px;
  padding: 7px 9px;
  display: flex;
  align-items: center;
  gap: var(--psp-space-2);
  cursor: pointer;
  font-size: var(--psp-font-md);
  font-weight: 550;
  line-height: var(--psp-line-sm);
  min-width: 0;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  transition: border-color 140ms ease, background-color 140ms ease, box-shadow 140ms ease;
}

.dsh-prism-palette-label {
  display: block;
  flex: 1 1 auto;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left;
}

.dsh-prism-palette-btn:hover {
  background: var(--psp-card-hover);
  border-color: var(--psp-border-strong);
}

.dsh-prism-palette-btn[data-active="true"] {
  border-color: color-mix(in srgb, var(--psp-accent) 72%, transparent);
  background: color-mix(in srgb, var(--psp-accent) 11%, var(--psp-card));
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--psp-accent) 30%, transparent), 0 0 14px color-mix(in srgb, var(--psp-accent-glow) 55%, transparent);
}

.dsh-prism-swatch {
  width: 24px;
  height: 16px;
  border-radius: 5px;
  overflow: hidden;
  display: flex;
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.18);
  flex-shrink: 0;
}

.dsh-prism-swatch-half {
  width: 50%;
  height: 100%;
  display: block;
}

.dsh-prism-pill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.dsh-prism-font-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.dsh-prism-accent-pill {
  appearance: none;
  border: 1px solid var(--psp-border);
  background: var(--psp-card);
  color: var(--psp-ink);
  border-radius: 999px;
  padding: 5px 10px;
  font-size: 11.5px;
  font-weight: 550;
  line-height: 1.25;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease, box-shadow 140ms ease;
}

.dsh-prism-font-grid .dsh-prism-accent-pill {
  border-radius: 9px;
  padding: 7px 10px;
}

.dsh-prism-accent-label {
  display: block;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dsh-prism-accent-pill:hover {
  background: var(--psp-card-hover);
  border-color: var(--psp-border-strong);
}

.dsh-prism-accent-pill[data-active="true"] {
  border-color: color-mix(in srgb, var(--psp-accent) 68%, transparent);
  background: color-mix(in srgb, var(--psp-accent) 16%, transparent);
  box-shadow: 0 0 12px color-mix(in srgb, var(--psp-accent-glow) 60%, transparent);
}

.dsh-prism-accent-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.34);
}

/* Custom optical range slider */
.dsh-prism-range-wrap {
  display: flex;
  align-items: center;
  padding: 4px 0;
}

.dsh-prism-range {
  -webkit-appearance: none;
  appearance: none;
  flex: 1;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  outline: none;
  cursor: pointer;
  background: linear-gradient(
    90deg,
    var(--psp-accent) 0%,
    var(--psp-accent-2) var(--psp-pct, 50%),
    var(--psp-track) var(--psp-pct, 50%),
    var(--psp-track) 100%
  );
}

.dsh-prism-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #FFFFFF;
  border: 2px solid var(--psp-accent);
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.34), 0 0 10px var(--psp-accent-glow);
  cursor: pointer;
  transition: transform 120ms ease, box-shadow 120ms ease;
}

.dsh-prism-range::-webkit-slider-thumb:hover {
  transform: scale(1.12);
  box-shadow: 0 1px 8px rgba(0, 0, 0, 0.42), 0 0 14px var(--psp-accent-glow);
}

.dsh-prism-range::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #FFFFFF;
  border: 2px solid var(--psp-accent);
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.34), 0 0 10px var(--psp-accent-glow);
  cursor: pointer;
}

/* Unified grouped frosted switch list */
.dsh-prism-modules-grid {
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  background: var(--psp-card);
  border: 1px solid var(--psp-border);
  overflow: hidden;
}

.dsh-prism-module-card {
  appearance: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border: 0;
  border-bottom: 1px solid var(--psp-border);
  background: transparent;
  cursor: pointer;
  transition: background-color 140ms ease;
  text-align: left;
  width: 100%;
  min-width: 0;
  color: inherit;
}

.dsh-prism-module-card:last-child {
  border-bottom: 0;
}

.dsh-prism-module-card:hover {
  background: var(--psp-card-hover);
}

.dsh-prism-single-toggle {
  appearance: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--psp-card);
  border: 1px solid var(--psp-border);
  cursor: pointer;
  text-align: left;
  width: 100%;
  color: inherit;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.dsh-prism-single-toggle:hover {
  background: var(--psp-card-hover);
  border-color: var(--psp-border-strong);
}

.dsh-prism-module-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1 1 auto;
}

.dsh-prism-module-name {
  font-size: 12.5px;
  line-height: var(--psp-line-sm);
  font-weight: 600;
  color: var(--psp-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dsh-prism-module-desc {
  font-size: var(--psp-font-sm);
  line-height: 15px;
  color: var(--psp-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dsh-prism-switch {
  width: 34px;
  height: 19px;
  border-radius: 999px;
  background: var(--psp-track);
  position: relative;
  flex-shrink: 0;
  transition: background 180ms ease, box-shadow 180ms ease;
}

.dsh-prism-switch[data-checked="true"] {
  background: linear-gradient(135deg, var(--psp-accent), var(--psp-accent-2));
  box-shadow: 0 0 12px var(--psp-accent-glow);
}

.dsh-prism-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #FFFFFF;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.dsh-prism-switch[data-checked="true"] .dsh-prism-switch-knob {
  transform: translateX(15px);
}

/* Action sub-tabs inside Companions tab */
.dsh-prism-subtabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 3px;
  padding: 2px;
  border-radius: 9px;
  background: rgba(148, 163, 184, 0.08);
  border: 1px solid var(--psp-border);
}

.dsh-prism-subtab-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--psp-muted);
  font-size: 11px;
  font-weight: 600;
  padding: 5px 4px;
  border-radius: 7px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease, color 140ms ease;
}

.dsh-prism-subtab-btn:hover {
  color: var(--psp-ink);
}

.dsh-prism-subtab-btn[data-active="true"] {
  background: color-mix(in srgb, var(--psp-accent) 20%, transparent);
  color: var(--psp-ink);
}

.dsh-prism-playground-row {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.dsh-prism-settings[data-action-tab="tricks"] .dsh-prism-playground-row:not([data-action-group="tricks"]),
.dsh-prism-settings[data-action-tab="theater"] .dsh-prism-playground-row:not([data-action-group="theater"]),
.dsh-prism-settings[data-action-tab="props"] .dsh-prism-playground-row:not([data-action-group="props"]),
.dsh-prism-settings[data-action-tab="events"] .dsh-prism-playground-row:not([data-action-group="events"]) {
  display: none;
}

.dsh-prism-action-btn {
  appearance: none;
  border: 1px solid var(--psp-border);
  background: var(--psp-card);
  color: var(--psp-ink);
  font-size: 11.5px;
  font-weight: 550;
  line-height: 1.25;
  padding: 5px 10px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease, border-color 140ms ease, transform 120ms ease;
}

.dsh-prism-action-btn:hover:not(:disabled) {
  background: color-mix(in srgb, var(--psp-accent) 16%, var(--psp-card-hover));
  border-color: color-mix(in srgb, var(--psp-accent) 52%, transparent);
  transform: translateY(-1px);
}

.dsh-prism-action-btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.dsh-prism-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--psp-space-2);
}

.dsh-prism-reset-btn {
  appearance: none;
  border: 1px solid var(--psp-border-strong);
  background: transparent;
  color: var(--psp-ink);
  font-size: 11.5px;
  font-weight: 550;
  line-height: 1.25;
  padding: 5px 12px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.dsh-prism-reset-btn:hover {
  background: var(--psp-card-hover);
  border-color: var(--psp-accent);
}

.dsh-prism-credits {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--psp-space-2);
  padding: 7px 11px;
  border-radius: 10px;
  border: 1px solid var(--psp-border);
  background: var(--psp-card);
  font-size: 11px;
  line-height: 1.2;
  color: var(--psp-muted);
}

.dsh-prism-credits-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dsh-prism-credits-name {
  color: var(--psp-ink);
  font-weight: 600;
}

.dsh-prism-credits-version {
  font-size: 10.5px;
  font-weight: 500;
  color: var(--psp-muted);
  font-variant-numeric: tabular-nums;
}

.dsh-prism-credits-link {
  color: var(--psp-muted);
  font-size: 11px;
  font-weight: 550;
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  transition: color 140ms ease, opacity 140ms ease;
}

.dsh-prism-credits-link:hover {
  color: var(--psp-accent);
}

@container prism-dock (max-width: 460px) {
  .dsh-prism-section-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}

@container prism-dock (max-width: 360px) {
  .dsh-prism-settings {
    gap: 11px;
  }
  .dsh-prism-seg-btn {
    padding: var(--psp-space-2) var(--psp-space-1);
  }
  .dsh-prism-palette-btn {
    gap: var(--psp-space-1);
    padding: 6px 7px;
  }
  .dsh-prism-palette-grid {
    gap: 5px;
  }
  .dsh-prism-accent-pill {
    padding: 4px 8px;
  }
}
`;

function ensureSettingsStyle(doc) {
  if (!doc || typeof doc.createElement !== 'function') return null;
  const existing = doc.getElementById?.(SETTINGS_STYLE_ID);
  if (existing) {
    existing.textContent = SETTINGS_CSS;
    return existing;
  }
  if (!doc.head || typeof doc.head.appendChild !== 'function') return null;
  const styleEl = doc.createElement('style');
  styleEl.id = SETTINGS_STYLE_ID;
  styleEl.textContent = SETTINGS_CSS;
  doc.head.appendChild(styleEl);
  return styleEl;
}

function countEnabledModules(cfg) {
  const modules = cfg?.modules ?? {};
  return MODULE_OPTIONS.reduce(
    (sum, item) => sum + (modules[item.key] ? 1 : 0),
    0,
  );
}

function getAccentGradient(accentId, isDark) {
  const def = ACCENTS[accentId] ?? ACCENTS.default;
  const branch = isDark ? def.dark : def.light;
  const stops = branch.stops;
  return `linear-gradient(135deg, ${stops[0]}, ${stops[1]}, ${stops[2] ?? stops[1]})`;
}

function formatPercent(ambientIntensity) {
  const clamped = Math.min(1, Math.max(0, Number(ambientIntensity) || 0));
  return Math.round(clamped * 100);
}

function rangePct(value, min, max) {
  return `${Math.min(100, Math.max(0, ((value - min) / Math.max(1, max - min)) * 100)).toFixed(1)}%`;
}

export function createReactSettingsSection(React, configStore, _getEngineStats, onCompanionAction) {
  if (!React || typeof React.createElement !== 'function') {
    throw new TypeError('createReactSettingsSection requires a React instance with createElement');
  }

  const h = React.createElement;
  const useState = React.useState;
  const useEffect = React.useEffect;

  return function ObsidianPrismSettingsSection() {
    const [cfg, setCfg] = useState(() => configStore.get());
    const [activeTab, setActiveTab] = useState('appearance');
    const [actionTab, setActionTab] = useState('tricks');

    useEffect(() => {
      if (typeof document !== 'undefined') {
        ensureSettingsStyle(document);
      }
      const unsubscribe =
        typeof configStore.subscribe === 'function'
          ? configStore.subscribe((next) => {
              setCfg(next);
            })
          : () => {};

      return () => {
        unsubscribe();
      };
    }, []);

    const isDark = configStore.resolveDark();
    const activePalette = configStore.getActivePalette();
    const intensityPct = formatPercent(cfg.ambientIntensity);
    const petScalePct = Math.round(Math.min(2.2, Math.max(0.6, Number(cfg.petScale) || 1.4)) * 100);
    const speechBubbleOn = Boolean(cfg.petSpeechBubble);
    const floatingToggleOn = cfg.floatingToggle !== false;
    const enabledCount = countEnabledModules(cfg);

    return h(
      'section',
      {
        className: 'dsh-prism-settings',
        'data-prism-settings': 'true',
        'data-prism-panel-dark': String(Boolean(isDark)),
        'data-active-tab': activeTab,
        'data-action-tab': actionTab,
      },
      // Header
      h(
        'header',
        { className: 'dsh-prism-settings-head' },
        h(
          'div',
          { className: 'dsh-prism-settings-title-wrap' },
          h(
            'h3',
            { className: 'dsh-prism-settings-title' },
            h('span', { className: 'dsh-prism-settings-gem', 'aria-hidden': 'true' }),
            ABOUT_TITLE,
          ),
        ),
        h('span', { className: 'dsh-prism-badge' }, `${activePalette.label} · ${isDark ? '深色' : '浅色'}`),
      ),

      // Main 3-tab bar
      h(
        'nav',
        { className: 'dsh-prism-tabs', role: 'tablist', 'aria-label': '设置分区' },
        ...MAIN_TABS.map((tab) =>
          h(
            'button',
            {
              key: tab.id,
              type: 'button',
              role: 'tab',
              className: 'dsh-prism-tab-btn',
              'data-prism-tab': tab.id,
              'data-active': String(activeTab === tab.id),
              'aria-selected': String(activeTab === tab.id),
              onClick: () => setActiveTab(tab.id),
            },
            tab.label,
          ),
        ),
      ),

      // TAB 1: Appearance
      h(
        'div',
        { className: 'dsh-prism-tab-pane', 'data-tab': 'appearance' },
        h(
          'div',
          { className: 'dsh-prism-section' },
          h('span', { className: 'dsh-prism-label' }, '主题模式'),
          h(
            'div',
            { className: 'dsh-prism-segment', role: 'radiogroup', 'aria-label': '主题模式' },
            ...THEME_MODES.map((mode) =>
              h(
                'button',
                {
                  key: mode.id,
                  type: 'button',
                  className: 'dsh-prism-seg-btn',
                  'data-setting': 'themeMode',
                  'data-value': mode.id,
                  'data-active': String(cfg.themeMode === mode.id),
                  'aria-pressed': String(cfg.themeMode === mode.id),
                  onClick: () => configStore.set({ themeMode: mode.id }),
                },
                h('span', { className: 'dsh-prism-seg-label' }, mode.label),
              ),
            ),
          ),
        ),
        h(
          'div',
          { className: 'dsh-prism-section-row' },
          h(
            'div',
            { className: 'dsh-prism-section' },
            h('span', { className: 'dsh-prism-label' }, '深色色板'),
            h(
              'div',
              { className: 'dsh-prism-palette-grid' },
              ...DARK_PALETTES.map((pid) => {
                const p = PALETTES[pid];
                const active = cfg.darkPalette === pid;
                return h(
                  'button',
                  {
                    key: pid,
                    type: 'button',
                    className: 'dsh-prism-palette-btn',
                    'data-setting': 'darkPalette',
                    'data-value': pid,
                    'data-active': String(active),
                    'aria-pressed': String(active),
                    onClick: () => configStore.set({ darkPalette: pid }),
                  },
                  h(
                    'span',
                    { className: 'dsh-prism-swatch', 'aria-hidden': 'true' },
                    h('span', { className: 'dsh-prism-swatch-half', style: { background: p.canvas } }),
                    h('span', { className: 'dsh-prism-swatch-half', style: { background: p.accentHex } }),
                  ),
                  h('span', { className: 'dsh-prism-palette-label' }, p.label),
                );
              }),
            ),
          ),
          h(
            'div',
            { className: 'dsh-prism-section' },
            h('span', { className: 'dsh-prism-label' }, '浅色色板'),
            h(
              'div',
              { className: 'dsh-prism-palette-grid' },
              ...LIGHT_PALETTES.map((pid) => {
                const p = PALETTES[pid];
                const active = cfg.lightPalette === pid;
                return h(
                  'button',
                  {
                    key: pid,
                    type: 'button',
                    className: 'dsh-prism-palette-btn',
                    'data-setting': 'lightPalette',
                    'data-value': pid,
                    'data-active': String(active),
                    'aria-pressed': String(active),
                    onClick: () => configStore.set({ lightPalette: pid }),
                  },
                  h(
                    'span',
                    { className: 'dsh-prism-swatch', 'aria-hidden': 'true' },
                    h('span', { className: 'dsh-prism-swatch-half', style: { background: p.canvas } }),
                    h('span', { className: 'dsh-prism-swatch-half', style: { background: p.accentHex } }),
                  ),
                  h('span', { className: 'dsh-prism-palette-label' }, p.label),
                );
              }),
            ),
          ),
        ),
        h(
          'div',
          { className: 'dsh-prism-section' },
          h('span', { className: 'dsh-prism-label' }, '光学强调色'),
          h(
            'div',
            { className: 'dsh-prism-pill-row' },
            ...ACCENT_OPTIONS.map((opt) => {
              const active = cfg.accent === opt.id;
              return h(
                'button',
                {
                  key: opt.id,
                  type: 'button',
                  className: 'dsh-prism-accent-pill',
                  'data-setting': 'accent',
                  'data-value': opt.id,
                  'data-active': String(active),
                  'aria-pressed': String(active),
                  onClick: () => configStore.set({ accent: opt.id }),
                },
                h('span', {
                  className: 'dsh-prism-accent-dot',
                  'aria-hidden': 'true',
                  style: { background: getAccentGradient(opt.id, isDark) },
                }),
                h('span', { className: 'dsh-prism-accent-label' }, opt.label),
              );
            }),
          ),
        ),
        h(
          'div',
          { className: 'dsh-prism-section' },
          h('span', { className: 'dsh-prism-label' }, '场景预设'),
          h(
            'div',
            { className: 'dsh-prism-segment' },
            ...PRESET_OPTIONS.map((opt) => {
              const active = cfg.preset === opt.id;
              return h(
                'button',
                {
                  key: opt.id,
                  type: 'button',
                  className: 'dsh-prism-seg-btn',
                  'data-setting': 'preset',
                  'data-value': opt.id,
                  'data-active': String(active),
                  'aria-pressed': String(active),
                  onClick: () => configStore.applyPreset(opt.id),
                },
                h('span', { className: 'dsh-prism-seg-label' }, opt.label),
                h('span', { className: 'dsh-prism-seg-hint' }, opt.hint),
              );
            }),
          ),
        ),
        h(
          'div',
          { className: 'dsh-prism-card-group' },
          h(
            'div',
            { className: 'dsh-prism-section' },
            h(
              'div',
              { className: 'dsh-prism-label-row' },
              h('span', { className: 'dsh-prism-label' }, '环境光强度'),
              h('span', { className: 'dsh-prism-value', 'data-intensity-readout': 'true' }, `${intensityPct}%`),
            ),
            h(
              'div',
              { className: 'dsh-prism-range-wrap' },
              h('input', {
                type: 'range',
                min: 0,
                max: 100,
                step: 1,
                value: intensityPct,
                className: 'dsh-prism-range',
                style: { '--psp-pct': rangePct(intensityPct, 0, 100) },
                'aria-label': '环境光强度',
                onChange: (e) => {
                  const raw = Number(e?.target?.value ?? intensityPct);
                  configStore.set({ ambientIntensity: Math.min(1, Math.max(0, raw / 100)) });
                },
              }),
            ),
          ),
        ),
        h(
          'div',
          { className: 'dsh-prism-section' },
          h('span', { className: 'dsh-prism-label' }, '字体预设'),
          h(
            'div',
            { className: 'dsh-prism-font-grid', 'data-setting-group': 'fontPreset' },
            ...FONT_PRESET_OPTIONS.map((opt) => {
              const active = (cfg.fontPreset ?? 'default') === opt.id;
              return h(
                'button',
                {
                  key: opt.id,
                  type: 'button',
                  className: 'dsh-prism-accent-pill',
                  title: opt.title,
                  'data-setting': 'fontPreset',
                  'data-value': opt.id,
                  'data-active': String(active),
                  'aria-pressed': String(active),
                  onClick: () => configStore.set({ fontPreset: opt.id }),
                },
                h('span', { className: 'dsh-prism-accent-label' }, opt.label),
              );
            }),
          ),
        ),
        h(
          'button',
          {
            type: 'button',
            role: 'switch',
            className: 'dsh-prism-single-toggle',
            'data-setting': 'floatingToggle',
            'aria-checked': String(floatingToggleOn),
            onClick: () => configStore.set({ floatingToggle: !floatingToggleOn }),
          },
          h(
            'span',
            { className: 'dsh-prism-module-info' },
            h('span', { className: 'dsh-prism-module-name' }, '显示悬浮按钮'),
            h('span', { className: 'dsh-prism-module-desc' }, '可拖动定位；关闭后可用 Alt+Shift+P 或系统设置打开'),
          ),
          h(
            'span',
            { className: 'dsh-prism-switch', 'data-checked': String(floatingToggleOn), 'aria-hidden': 'true' },
            h('span', { className: 'dsh-prism-switch-knob' }),
          ),
        ),
      ),

      // TAB 2: Modules / Engine
      h(
        'div',
        { className: 'dsh-prism-tab-pane', 'data-tab': 'modules' },
        h(
          'div',
          { className: 'dsh-prism-section' },
          h(
            'div',
            { className: 'dsh-prism-label-row' },
            h('span', { className: 'dsh-prism-label' }, '模块独立开关'),
            h('span', { className: 'dsh-prism-value' }, `${enabledCount} / ${MODULE_OPTIONS.length} 已启用`),
          ),
          h(
            'div',
            { className: 'dsh-prism-modules-grid' },
            ...MODULE_OPTIONS.map((mod) => {
              const enabled = Boolean(cfg.modules?.[mod.key]);
              return h(
                'button',
                {
                  key: mod.key,
                  type: 'button',
                  role: 'switch',
                  className: 'dsh-prism-module-card',
                  'data-module-toggle': mod.key,
                  'aria-checked': String(enabled),
                  onClick: () => configStore.setModule(mod.key, !enabled),
                },
                h(
                  'span',
                  { className: 'dsh-prism-module-info' },
                  h('span', { className: 'dsh-prism-module-name' }, mod.label),
                  h('span', { className: 'dsh-prism-module-desc' }, mod.desc),
                ),
                h(
                  'span',
                  { className: 'dsh-prism-switch', 'data-checked': String(enabled), 'aria-hidden': 'true' },
                  h('span', { className: 'dsh-prism-switch-knob' }),
                ),
              );
            }),
          ),
        ),
      ),

      // TAB 3: Pixel Companions
      h(
        'div',
        { className: 'dsh-prism-tab-pane', 'data-tab': 'companions' },
        h(
          'div',
          { className: 'dsh-prism-card-group' },
          h(
            'div',
            { className: 'dsh-prism-section' },
            h(
              'div',
              { className: 'dsh-prism-label-row' },
              h('span', { className: 'dsh-prism-label' }, '宠物大小'),
              h('span', { className: 'dsh-prism-value', 'data-pet-scale-readout': 'true' }, `${petScalePct}%`),
            ),
            h(
              'div',
              { className: 'dsh-prism-range-wrap' },
              h('input', {
                type: 'range',
                min: 60,
                max: 220,
                step: 5,
                value: petScalePct,
                className: 'dsh-prism-range',
                style: { '--psp-pct': rangePct(petScalePct, 60, 220) },
                'aria-label': '宠物大小',
                onChange: (e) => {
                  const raw = Number(e?.target?.value ?? petScalePct);
                  configStore.set({ petScale: Math.min(2.2, Math.max(0.6, raw / 100)) });
                },
              }),
            ),
          ),
        ),
        h(
          'button',
          {
            type: 'button',
            role: 'switch',
            className: 'dsh-prism-single-toggle',
            'data-setting': 'petSpeechBubble',
            'aria-checked': String(speechBubbleOn),
            onClick: () => configStore.set({ petSpeechBubble: !speechBubbleOn }),
          },
          h(
            'span',
            { className: 'dsh-prism-module-info' },
            h('span', { className: 'dsh-prism-module-name' }, '宠物对话气泡'),
            h('span', { className: 'dsh-prism-module-desc' }, '关闭后宠物安静陪伴，不弹出文字气泡'),
          ),
          h(
            'span',
            { className: 'dsh-prism-switch', 'data-checked': String(speechBubbleOn), 'aria-hidden': 'true' },
            h('span', { className: 'dsh-prism-switch-knob' }),
          ),
        ),
        h(
          'div',
          { className: 'dsh-prism-card-group' },
          h(
            'div',
            { className: 'dsh-prism-section' },
            h('span', { className: 'dsh-prism-label' }, '季节装饰'),
            h(
              'div',
              { className: 'dsh-prism-pill-row', 'data-setting-group': 'seasonalTheme' },
              ...SEASONAL_OPTIONS.map((opt) => {
                const active = (cfg.seasonalTheme ?? 'auto') === opt.id;
                return h(
                  'button',
                  {
                    key: opt.id,
                    type: 'button',
                    className: 'dsh-prism-accent-pill',
                    'data-setting': 'seasonalTheme',
                    'data-value': opt.id,
                    'data-active': String(active),
                    'aria-pressed': String(active),
                    onClick: () => configStore.set({ seasonalTheme: opt.id }),
                  },
                  h('span', { className: 'dsh-prism-accent-label' }, opt.label),
                );
              }),
            ),
          ),
          h(
            'div',
            { className: 'dsh-prism-section' },
            h('span', { className: 'dsh-prism-label' }, '装饰画风'),
            h(
              'div',
              { className: 'dsh-prism-pill-row', 'data-setting-group': 'decorStyle' },
              ...DECOR_STYLE_OPTIONS.map((opt) => {
                const active = (cfg.decorStyle ?? 'pixel') === opt.id;
                return h(
                  'button',
                  {
                    key: opt.id,
                    type: 'button',
                    className: 'dsh-prism-accent-pill',
                    'data-setting': 'decorStyle',
                    'data-value': opt.id,
                    'data-active': String(active),
                    'aria-pressed': String(active),
                    onClick: () => configStore.set({ decorStyle: opt.id }),
                  },
                  h('span', { className: 'dsh-prism-accent-label' }, opt.label),
                );
              }),
            ),
          ),
        ),
        typeof onCompanionAction === 'function'
          ? h(
              'div',
              { className: 'dsh-prism-card-group', 'data-prism-playground': 'true' },
              h(
                'div',
                { className: 'dsh-prism-label-row' },
                h('span', { className: 'dsh-prism-label' }, '互动工坊'),
              ),
              h(
                'div',
                { className: 'dsh-prism-subtabs' },
                ...ACTION_TABS.map((g) =>
                  h(
                    'button',
                    {
                      key: g.id,
                      type: 'button',
                      className: 'dsh-prism-subtab-btn',
                      'data-action-tab-btn': g.id,
                      'data-active': String(actionTab === g.id),
                      onClick: () => setActionTab(g.id),
                    },
                    g.label,
                  ),
                ),
              ),
              ...ACTION_TABS.map((g) =>
                h(
                  'div',
                  { key: g.id, className: 'dsh-prism-playground-row', 'data-action-group': g.id },
                  ...g.items.map((act) =>
                    h(
                      'button',
                      {
                        key: act.id,
                        type: 'button',
                        className: 'dsh-prism-action-btn',
                        'data-companion-action': act.id,
                        disabled: !cfg.modules?.whaleCompanions || cfg.preset === 'silent',
                        onClick: () => onCompanionAction(act.id),
                      },
                      act.label,
                    ),
                  ),
                ),
              ),
            )
          : null,
      ),

      // Reset action
      h(
        'footer',
        { className: 'dsh-prism-footer', 'data-prism-reset-bar': 'true' },
        h(
          'button',
          {
            type: 'button',
            className: 'dsh-prism-reset-btn',
            'data-prism-reset': 'true',
            onClick: () => configStore.reset(),
          },
          '恢复默认',
        ),
      ),

      // Minimal single-line footer
      h(
        'div',
        { className: 'dsh-prism-credits', 'data-prism-credits': 'true', 'data-prism-about': 'true' },
        h(
          'span',
          { className: 'dsh-prism-credits-meta' },
          h('span', { className: 'dsh-prism-credits-name' }, ABOUT_TITLE),
          h('span', { className: 'dsh-prism-credits-version' }, `· ${ABOUT_VERSION}`),
        ),
        h(
          'a',
          {
            className: 'dsh-prism-credits-link',
            href: ABOUT_GITHUB_URL,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          '@Knight-wb',
        ),
      ),
    );
  };
}

export function mountDomSettingsPanel(containerEl, configStore, _getEngineStats, onCompanionAction) {
  if (!containerEl || !configStore) {
    return { dispose() {} };
  }

  const doc = containerEl.ownerDocument ?? (typeof document !== 'undefined' ? document : null);
  if (!doc || typeof doc.createElement !== 'function') {
    return { dispose() {} };
  }

  ensureSettingsStyle(doc);

  let disposed = false;
  let activeTab = 'appearance';
  let actionTab = 'tricks';
  const cleanups = [];

  const root = doc.createElement('section');
  root.className = 'dsh-prism-settings';
  root.setAttribute('data-prism-settings', 'true');
  root.setAttribute('data-active-tab', activeTab);
  root.setAttribute('data-action-tab', actionTab);

  function el(tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function bind(node, event, handler) {
    node.addEventListener?.(event, handler);
    cleanups.push(() => node.removeEventListener?.(event, handler));
  }

  function applyRangeFill(input, val, min, max) {
    const pct = rangePct(val, min, max);
    if (typeof input.style?.setProperty === 'function') {
      input.style.setProperty('--psp-pct', pct);
    } else if (input.style) {
      input.style['--psp-pct'] = pct;
    }
  }

  // Header
  const head = el('header', 'dsh-prism-settings-head');
  const titleWrap = el('div', 'dsh-prism-settings-title-wrap');
  const title = el('h3', 'dsh-prism-settings-title');
  const gem = el('span', 'dsh-prism-settings-gem');
  gem.setAttribute('aria-hidden', 'true');
  title.appendChild(gem);
  title.appendChild(doc.createTextNode(ABOUT_TITLE));
  titleWrap.appendChild(title);
  const badgeEl = el('span', 'dsh-prism-badge');
  head.appendChild(titleWrap);
  head.appendChild(badgeEl);
  root.appendChild(head);

  // Main 3-tab bar
  const tabBar = el('nav', 'dsh-prism-tabs');
  tabBar.setAttribute('role', 'tablist');
  tabBar.setAttribute('aria-label', '设置分区');
  const mainTabButtons = new Map();
  for (const tab of MAIN_TABS) {
    const btn = el('button', 'dsh-prism-tab-btn', tab.label);
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('data-prism-tab', tab.id);
    btn.setAttribute('data-active', String(tab.id === activeTab));
    btn.setAttribute('aria-selected', String(tab.id === activeTab));
    bind(btn, 'click', () => {
      activeTab = tab.id;
      root.setAttribute('data-active-tab', activeTab);
      for (const [id, b] of mainTabButtons.entries()) {
        b.setAttribute('data-active', String(id === activeTab));
        b.setAttribute('aria-selected', String(id === activeTab));
      }
    });
    tabBar.appendChild(btn);
    mainTabButtons.set(tab.id, btn);
  }
  root.appendChild(tabBar);

  // TAB 1: Appearance
  const appearancePane = el('div', 'dsh-prism-tab-pane');
  appearancePane.setAttribute('data-tab', 'appearance');

  const modeSection = el('div', 'dsh-prism-section');
  modeSection.appendChild(el('span', 'dsh-prism-label', '主题模式'));
  const modeSeg = el('div', 'dsh-prism-segment');
  modeSeg.setAttribute('role', 'radiogroup');
  modeSeg.setAttribute('aria-label', '主题模式');
  const modeButtons = new Map();
  for (const mode of THEME_MODES) {
    const btn = el('button', 'dsh-prism-seg-btn');
    btn.type = 'button';
    btn.setAttribute('data-setting', 'themeMode');
    btn.setAttribute('data-value', mode.id);
    btn.appendChild(el('span', 'dsh-prism-seg-label', mode.label));
    bind(btn, 'click', () => configStore.set({ themeMode: mode.id }));
    modeSeg.appendChild(btn);
    modeButtons.set(mode.id, btn);
  }
  modeSection.appendChild(modeSeg);
  appearancePane.appendChild(modeSection);

  const paletteRow = el('div', 'dsh-prism-section-row');
  const darkPaletteButtons = new Map();
  const lightPaletteButtons = new Map();
  function buildPaletteColumn(titleText, ids, settingKey, mapRef) {
    const col = el('div', 'dsh-prism-section');
    col.appendChild(el('span', 'dsh-prism-label', titleText));
    const grid = el('div', 'dsh-prism-palette-grid');
    for (const pid of ids) {
      const p = PALETTES[pid];
      const btn = el('button', 'dsh-prism-palette-btn');
      btn.type = 'button';
      btn.setAttribute('data-setting', settingKey);
      btn.setAttribute('data-value', pid);
      const swatch = el('span', 'dsh-prism-swatch');
      swatch.setAttribute('aria-hidden', 'true');
      const left = el('span', 'dsh-prism-swatch-half');
      left.style.background = p.canvas;
      const right = el('span', 'dsh-prism-swatch-half');
      right.style.background = p.accentHex;
      swatch.appendChild(left);
      swatch.appendChild(right);
      btn.appendChild(swatch);
      btn.appendChild(el('span', 'dsh-prism-palette-label', p.label));
      bind(btn, 'click', () => configStore.set({ [settingKey]: pid }));
      grid.appendChild(btn);
      mapRef.set(pid, btn);
    }
    col.appendChild(grid);
    return col;
  }
  paletteRow.appendChild(buildPaletteColumn('深色色板', DARK_PALETTES, 'darkPalette', darkPaletteButtons));
  paletteRow.appendChild(buildPaletteColumn('浅色色板', LIGHT_PALETTES, 'lightPalette', lightPaletteButtons));
  appearancePane.appendChild(paletteRow);

  const accentSection = el('div', 'dsh-prism-section');
  accentSection.appendChild(el('span', 'dsh-prism-label', '光学强调色'));
  const accentRow = el('div', 'dsh-prism-pill-row');
  const accentButtons = new Map();
  for (const opt of ACCENT_OPTIONS) {
    const btn = el('button', 'dsh-prism-accent-pill');
    btn.type = 'button';
    btn.setAttribute('data-setting', 'accent');
    btn.setAttribute('data-value', opt.id);
    const dot = el('span', 'dsh-prism-accent-dot');
    dot.setAttribute('aria-hidden', 'true');
    btn.appendChild(dot);
    btn.appendChild(el('span', 'dsh-prism-accent-label', opt.label));
    bind(btn, 'click', () => configStore.set({ accent: opt.id }));
    accentRow.appendChild(btn);
    accentButtons.set(opt.id, { btn, dot });
  }
  accentSection.appendChild(accentRow);
  appearancePane.appendChild(accentSection);

  const presetSection = el('div', 'dsh-prism-section');
  presetSection.appendChild(el('span', 'dsh-prism-label', '场景预设'));
  const presetSeg = el('div', 'dsh-prism-segment');
  const presetButtons = new Map();
  for (const opt of PRESET_OPTIONS) {
    const btn = el('button', 'dsh-prism-seg-btn');
    btn.type = 'button';
    btn.setAttribute('data-setting', 'preset');
    btn.setAttribute('data-value', opt.id);
    btn.appendChild(el('span', 'dsh-prism-seg-label', opt.label));
    btn.appendChild(el('span', 'dsh-prism-seg-hint', opt.hint));
    bind(btn, 'click', () => configStore.applyPreset(opt.id));
    presetSeg.appendChild(btn);
    presetButtons.set(opt.id, btn);
  }
  presetSection.appendChild(presetSeg);
  appearancePane.appendChild(presetSection);

  const intensityCard = el('div', 'dsh-prism-card-group');
  const intensitySection = el('div', 'dsh-prism-section');
  const intensityHead = el('div', 'dsh-prism-label-row');
  intensityHead.appendChild(el('span', 'dsh-prism-label', '环境光强度'));
  const intensityValueEl = el('span', 'dsh-prism-value');
  intensityValueEl.setAttribute('data-intensity-readout', 'true');
  intensityHead.appendChild(intensityValueEl);
  intensitySection.appendChild(intensityHead);
  const rangeWrap = el('div', 'dsh-prism-range-wrap');
  const rangeInput = el('input', 'dsh-prism-range');
  rangeInput.type = 'range';
  rangeInput.min = '0';
  rangeInput.max = '100';
  rangeInput.step = '1';
  rangeInput.setAttribute('aria-label', '环境光强度');
  bind(rangeInput, 'input', () => {
    const pct = Math.min(100, Math.max(0, Number(rangeInput.value) || 0));
    intensityValueEl.textContent = `${pct}%`;
    applyRangeFill(rangeInput, pct, 0, 100);
    configStore.set({ ambientIntensity: pct / 100 });
  });
  rangeWrap.appendChild(rangeInput);
  intensitySection.appendChild(rangeWrap);
  intensityCard.appendChild(intensitySection);
  appearancePane.appendChild(intensityCard);

  const fontSection = el('div', 'dsh-prism-section');
  fontSection.appendChild(el('span', 'dsh-prism-label', '字体预设'));
  const fontRow = el('div', 'dsh-prism-font-grid');
  fontRow.setAttribute('data-setting-group', 'fontPreset');
  const fontPresetButtons = new Map();
  for (const opt of FONT_PRESET_OPTIONS) {
    const btn = el('button', 'dsh-prism-accent-pill');
    btn.type = 'button';
    btn.title = opt.title;
    btn.setAttribute('data-setting', 'fontPreset');
    btn.setAttribute('data-value', opt.id);
    btn.appendChild(el('span', 'dsh-prism-accent-label', opt.label));
    bind(btn, 'click', () => configStore.set({ fontPreset: opt.id }));
    fontRow.appendChild(btn);
    fontPresetButtons.set(opt.id, btn);
  }
  fontSection.appendChild(fontRow);
  appearancePane.appendChild(fontSection);

  const floatingToggleBtn = el('button', 'dsh-prism-single-toggle');
  floatingToggleBtn.type = 'button';
  floatingToggleBtn.setAttribute('role', 'switch');
  floatingToggleBtn.setAttribute('data-setting', 'floatingToggle');
  const floatingInfo = el('span', 'dsh-prism-module-info');
  floatingInfo.appendChild(el('span', 'dsh-prism-module-name', '显示悬浮按钮'));
  floatingInfo.appendChild(el('span', 'dsh-prism-module-desc', '可拖动定位；关闭后可用 Alt+Shift+P 或系统设置打开'));
  const floatingSw = el('span', 'dsh-prism-switch');
  floatingSw.setAttribute('aria-hidden', 'true');
  floatingSw.appendChild(el('span', 'dsh-prism-switch-knob'));
  floatingToggleBtn.appendChild(floatingInfo);
  floatingToggleBtn.appendChild(floatingSw);
  bind(floatingToggleBtn, 'click', () => {
    const cur = configStore.get().floatingToggle !== false;
    configStore.set({ floatingToggle: !cur });
  });
  appearancePane.appendChild(floatingToggleBtn);
  root.appendChild(appearancePane);

  // TAB 2: Modules / Engine
  const modulesPane = el('div', 'dsh-prism-tab-pane');
  modulesPane.setAttribute('data-tab', 'modules');
  const modulesSection = el('div', 'dsh-prism-section');
  const modulesHead = el('div', 'dsh-prism-label-row');
  modulesHead.appendChild(el('span', 'dsh-prism-label', '模块独立开关'));
  const modulesCountEl = el('span', 'dsh-prism-value');
  modulesHead.appendChild(modulesCountEl);
  modulesSection.appendChild(modulesHead);
  const modulesGrid = el('div', 'dsh-prism-modules-grid');
  const moduleSwitches = new Map();
  for (const mod of MODULE_OPTIONS) {
    const card = el('button', 'dsh-prism-module-card');
    card.type = 'button';
    card.setAttribute('role', 'switch');
    card.setAttribute('data-module-toggle', mod.key);
    const info = el('span', 'dsh-prism-module-info');
    info.appendChild(el('span', 'dsh-prism-module-name', mod.label));
    info.appendChild(el('span', 'dsh-prism-module-desc', mod.desc));
    const sw = el('span', 'dsh-prism-switch');
    sw.setAttribute('aria-hidden', 'true');
    sw.appendChild(el('span', 'dsh-prism-switch-knob'));
    card.appendChild(info);
    card.appendChild(sw);
    bind(card, 'click', () => {
      const current = Boolean(configStore.get().modules?.[mod.key]);
      configStore.setModule(mod.key, !current);
    });
    modulesGrid.appendChild(card);
    moduleSwitches.set(mod.key, { card, sw });
  }
  modulesSection.appendChild(modulesGrid);
  modulesPane.appendChild(modulesSection);
  root.appendChild(modulesPane);

  // TAB 3: Companions
  const companionsPane = el('div', 'dsh-prism-tab-pane');
  companionsPane.setAttribute('data-tab', 'companions');

  const petScaleCard = el('div', 'dsh-prism-card-group');
  const petScaleSection = el('div', 'dsh-prism-section');
  const petScaleHead = el('div', 'dsh-prism-label-row');
  petScaleHead.appendChild(el('span', 'dsh-prism-label', '宠物大小'));
  const petScaleValueEl = el('span', 'dsh-prism-value');
  petScaleValueEl.setAttribute('data-pet-scale-readout', 'true');
  petScaleHead.appendChild(petScaleValueEl);
  petScaleSection.appendChild(petScaleHead);
  const petScaleWrap = el('div', 'dsh-prism-range-wrap');
  const petScaleInput = el('input', 'dsh-prism-range');
  petScaleInput.type = 'range';
  petScaleInput.min = '60';
  petScaleInput.max = '220';
  petScaleInput.step = '5';
  petScaleInput.setAttribute('aria-label', '宠物大小');
  bind(petScaleInput, 'input', () => {
    const pct = Math.min(220, Math.max(60, Number(petScaleInput.value) || 140));
    petScaleValueEl.textContent = `${pct}%`;
    applyRangeFill(petScaleInput, pct, 60, 220);
    configStore.set({ petScale: pct / 100 });
  });
  petScaleWrap.appendChild(petScaleInput);
  petScaleSection.appendChild(petScaleWrap);
  petScaleCard.appendChild(petScaleSection);
  companionsPane.appendChild(petScaleCard);

  const bubbleToggleBtn = el('button', 'dsh-prism-single-toggle');
  bubbleToggleBtn.type = 'button';
  bubbleToggleBtn.setAttribute('role', 'switch');
  bubbleToggleBtn.setAttribute('data-setting', 'petSpeechBubble');
  const bubbleInfo = el('span', 'dsh-prism-module-info');
  bubbleInfo.appendChild(el('span', 'dsh-prism-module-name', '宠物对话气泡'));
  bubbleInfo.appendChild(el('span', 'dsh-prism-module-desc', '关闭后宠物安静陪伴，不弹出文字气泡'));
  const bubbleSw = el('span', 'dsh-prism-switch');
  bubbleSw.setAttribute('aria-hidden', 'true');
  bubbleSw.appendChild(el('span', 'dsh-prism-switch-knob'));
  bubbleToggleBtn.appendChild(bubbleInfo);
  bubbleToggleBtn.appendChild(bubbleSw);
  bind(bubbleToggleBtn, 'click', () => {
    configStore.set({ petSpeechBubble: !Boolean(configStore.get().petSpeechBubble) });
  });
  companionsPane.appendChild(bubbleToggleBtn);

  const decorCard = el('div', 'dsh-prism-card-group');
  const seasonSec = el('div', 'dsh-prism-section');
  seasonSec.appendChild(el('span', 'dsh-prism-label', '季节装饰'));
  const seasonRow = el('div', 'dsh-prism-pill-row');
  seasonRow.setAttribute('data-setting-group', 'seasonalTheme');
  const seasonButtons = new Map();
  for (const opt of SEASONAL_OPTIONS) {
    const btn = el('button', 'dsh-prism-accent-pill');
    btn.type = 'button';
    btn.setAttribute('data-setting', 'seasonalTheme');
    btn.setAttribute('data-value', opt.id);
    btn.appendChild(el('span', 'dsh-prism-accent-label', opt.label));
    bind(btn, 'click', () => configStore.set({ seasonalTheme: opt.id }));
    seasonRow.appendChild(btn);
    seasonButtons.set(opt.id, btn);
  }
  seasonSec.appendChild(seasonRow);
  decorCard.appendChild(seasonSec);

  const styleSec = el('div', 'dsh-prism-section');
  styleSec.appendChild(el('span', 'dsh-prism-label', '装饰画风'));
  const styleRow = el('div', 'dsh-prism-pill-row');
  styleRow.setAttribute('data-setting-group', 'decorStyle');
  const decorStyleButtons = new Map();
  for (const opt of DECOR_STYLE_OPTIONS) {
    const btn = el('button', 'dsh-prism-accent-pill');
    btn.type = 'button';
    btn.setAttribute('data-setting', 'decorStyle');
    btn.setAttribute('data-value', opt.id);
    btn.appendChild(el('span', 'dsh-prism-accent-label', opt.label));
    bind(btn, 'click', () => configStore.set({ decorStyle: opt.id }));
    styleRow.appendChild(btn);
    decorStyleButtons.set(opt.id, btn);
  }
  styleSec.appendChild(styleRow);
  decorCard.appendChild(styleSec);
  companionsPane.appendChild(decorCard);

  const playgroundButtons = [];
  const actionTabButtons = new Map();
  if (typeof onCompanionAction === 'function') {
    const pgCard = el('div', 'dsh-prism-card-group');
    pgCard.setAttribute('data-prism-playground', 'true');
    const pgHead = el('div', 'dsh-prism-label-row');
    pgHead.appendChild(el('span', 'dsh-prism-label', '互动工坊'));
    pgCard.appendChild(pgHead);

    const subTabs = el('div', 'dsh-prism-subtabs');
    for (const g of ACTION_TABS) {
      const tb = el('button', 'dsh-prism-subtab-btn', g.label);
      tb.type = 'button';
      tb.setAttribute('data-action-tab-btn', g.id);
      tb.setAttribute('data-active', String(g.id === actionTab));
      bind(tb, 'click', () => {
        actionTab = g.id;
        root.setAttribute('data-action-tab', actionTab);
        for (const [gid, b] of actionTabButtons.entries()) {
          b.setAttribute('data-active', String(gid === actionTab));
        }
      });
      subTabs.appendChild(tb);
      actionTabButtons.set(g.id, tb);
    }
    pgCard.appendChild(subTabs);

    for (const g of ACTION_TABS) {
      const row = el('div', 'dsh-prism-playground-row');
      row.setAttribute('data-action-group', g.id);
      for (const act of g.items) {
        const btn = el('button', 'dsh-prism-action-btn', act.label);
        btn.type = 'button';
        btn.setAttribute('data-companion-action', act.id);
        bind(btn, 'click', () => onCompanionAction(act.id));
        row.appendChild(btn);
        playgroundButtons.push(btn);
      }
      pgCard.appendChild(row);
    }
    companionsPane.appendChild(pgCard);
  }
  root.appendChild(companionsPane);

  // Reset action
  const footer = el('footer', 'dsh-prism-footer');
  footer.setAttribute('data-prism-reset-bar', 'true');
  const resetBtn = el('button', 'dsh-prism-reset-btn', '恢复默认');
  resetBtn.type = 'button';
  resetBtn.setAttribute('data-prism-reset', 'true');
  bind(resetBtn, 'click', () => configStore.reset());
  footer.appendChild(resetBtn);
  root.appendChild(footer);

  // Minimal single-line footer
  const about = el('div', 'dsh-prism-credits');
  about.setAttribute('data-prism-credits', 'true');
  about.setAttribute('data-prism-about', 'true');
  const aboutMeta = el('span', 'dsh-prism-credits-meta');
  aboutMeta.appendChild(el('span', 'dsh-prism-credits-name', ABOUT_TITLE));
  aboutMeta.appendChild(el('span', 'dsh-prism-credits-version', `· ${ABOUT_VERSION}`));
  const ghLink = el('a', 'dsh-prism-credits-link', '@Knight-wb');
  ghLink.href = ABOUT_GITHUB_URL;
  ghLink.target = '_blank';
  ghLink.rel = 'noopener noreferrer';
  about.appendChild(aboutMeta);
  about.appendChild(ghLink);
  root.appendChild(about);

  containerEl.appendChild(root);

  function syncStats(cfg) {
    if (disposed) return;
    const enabledCount = countEnabledModules(cfg ?? configStore.get());
    const nextModulesText = `${enabledCount} / ${MODULE_OPTIONS.length} 已启用`;
    if (modulesCountEl.textContent !== nextModulesText) modulesCountEl.textContent = nextModulesText;
  }

  function syncUi(cfg = configStore.get()) {
    if (disposed) return;
    const isDark = configStore.resolveDark();
    const activePalette = configStore.getActivePalette();

    root.setAttribute('data-prism-panel-dark', String(Boolean(isDark)));
    badgeEl.textContent = `${activePalette.label} · ${isDark ? '深色' : '浅色'}`;

    for (const [id, btn] of modeButtons.entries()) {
      const active = cfg.themeMode === id;
      btn.setAttribute('data-active', String(active));
      btn.setAttribute('aria-pressed', String(active));
    }
    for (const [pid, btn] of darkPaletteButtons.entries()) {
      const active = cfg.darkPalette === pid;
      btn.setAttribute('data-active', String(active));
      btn.setAttribute('aria-pressed', String(active));
    }
    for (const [pid, btn] of lightPaletteButtons.entries()) {
      const active = cfg.lightPalette === pid;
      btn.setAttribute('data-active', String(active));
      btn.setAttribute('aria-pressed', String(active));
    }
    for (const [aid, { btn, dot }] of accentButtons.entries()) {
      const active = cfg.accent === aid;
      btn.setAttribute('data-active', String(active));
      btn.setAttribute('aria-pressed', String(active));
      dot.style.background = getAccentGradient(aid, isDark);
    }
    for (const [pid, btn] of presetButtons.entries()) {
      const active = cfg.preset === pid;
      btn.setAttribute('data-active', String(active));
      btn.setAttribute('aria-pressed', String(active));
    }

    const pct = formatPercent(cfg.ambientIntensity);
    rangeInput.value = String(pct);
    intensityValueEl.textContent = `${pct}%`;
    applyRangeFill(rangeInput, pct, 0, 100);

    const psPct = Math.round(Math.min(2.2, Math.max(0.6, Number(cfg.petScale) || 1.4)) * 100);
    petScaleInput.value = String(psPct);
    petScaleValueEl.textContent = `${psPct}%`;
    applyRangeFill(petScaleInput, psPct, 60, 220);

    const speechOn = Boolean(cfg.petSpeechBubble);
    bubbleToggleBtn.setAttribute('aria-checked', String(speechOn));
    bubbleSw.setAttribute('data-checked', String(speechOn));

    const floatingOn = cfg.floatingToggle !== false;
    floatingToggleBtn.setAttribute('aria-checked', String(floatingOn));
    floatingSw.setAttribute('data-checked', String(floatingOn));

    for (const [key, { card, sw }] of moduleSwitches.entries()) {
      const enabled = Boolean(cfg.modules?.[key]);
      card.setAttribute('aria-checked', String(enabled));
      sw.setAttribute('data-checked', String(enabled));
    }

    const activeSeason = cfg.seasonalTheme ?? 'auto';
    for (const [sid, btn] of seasonButtons.entries()) {
      const active = activeSeason === sid;
      btn.setAttribute('data-active', String(active));
      btn.setAttribute('aria-pressed', String(active));
    }

    const activeDecorStyle = cfg.decorStyle === 'painted' ? 'painted' : 'pixel';
    for (const [dsid, btn] of decorStyleButtons.entries()) {
      const active = activeDecorStyle === dsid;
      btn.setAttribute('data-active', String(active));
      btn.setAttribute('aria-pressed', String(active));
    }

    const activeFontPreset = cfg.fontPreset ?? 'default';
    for (const [fid, btn] of fontPresetButtons.entries()) {
      const active = activeFontPreset === fid;
      btn.setAttribute('data-active', String(active));
      btn.setAttribute('aria-pressed', String(active));
    }

    const pgDisabled = !cfg.modules?.whaleCompanions || cfg.preset === 'silent';
    for (const btn of playgroundButtons) btn.disabled = pgDisabled;

    syncStats(cfg);
  }

  const unsubscribe =
    typeof configStore.subscribe === 'function'
      ? configStore.subscribe((next) => syncUi(next))
      : () => {};

  syncUi();

  function dispose() {
    if (disposed) return;
    disposed = true;
    unsubscribe();
    while (cleanups.length > 0) cleanups.pop()();
    root.remove?.();
  }

  return {
    root,
    update: syncUi,
    dispose,
  };
}
