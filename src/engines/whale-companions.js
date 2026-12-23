/**
 * Clean-room, MIT-licensed pixel companion stage & 2D physics engine for DSH Obsidian Prism.
 *
 * Roster: whale-chan (星鲸), coral-crab (珊瑚蟹), mini-whale (奶泡小鲸), mini-crab (钳钳小蟹).
 * Features:
 *   - Fixed-timestep 2D physics (gravity, bounce, wall ricochet, soft separation, 4-tall tower stacking)
 *   - Rich states: idle/blink, walk/scuttle, run (zoomies), hop, fly (anti-gravity prism hover),
 *     spout (whale fountain), snip (crab sparks), wave, sleep (Zzz), drag, dizzy, dance, piggyback
 *   - Built-in 2D particle FX canvas (bubbles, drops, sparks, puffs, confetti, glyphs, speedlines)
 *   - Easter eggs: rapid-click Zoomies combo, double-click signature tricks, drag-fling dizzy stars,
 *     4-stack rainbow aurora party, typing陪写 reaction, Konami code Prism Carnival, time-of-day greetings
 *   - Strict stage isolation: z-index 24 above horizon-aurora (z-index 10), pointer-events: none stage,
 *     pointer-events: auto hit-boxes on all 4 companions, 100% opaque, hidden on non-chat views.
 *
 * Derived cleanly from xzjhhh/dsh-obsidian-prism (MIT). Zero GPL code.
 */

import { syncNonChatViewAttribute } from '../core/view-guard.js';
import {
  COMPANION_IDS,
  COMPANION_META,
  COMPANION_QUOTES,
  COMPANION_SPRITES,
  RAINBOW_COLORS,
  getTimeGreetingPool,
  resolveCompanionPalette,
  getAccentGlowColor,
  drawPixelMatrix,
  drawSeasonalOutfit,
  renderParticle,
} from './pixel-companions-art.js';
import {
  PROP_IDS,
  EMOTION_IDS,
  drawActorProp,
  drawEmotionBadge,
  drawPaperPlane,
} from './companion-props.js';
import {
  SEASONAL_THEME_IDS,
  DECOR_STYLE_IDS,
  resolveSeasonalTheme,
  getDecorLayoutTier,
  getInteractiveZones,
  createSeasonalDecorState,
  renderSeasonalDecorBack,
  renderSeasonalDecorFront,
} from './seasonal-decor.js';

export {
  COMPANION_IDS,
  COMPANION_QUOTES,
  COMPANION_SPRITES,
  COMPANION_META,
  SEASONAL_THEME_IDS,
  DECOR_STYLE_IDS,
  PROP_IDS,
  EMOTION_IDS,
};

export const SKIT_IDS = Object.freeze([
  'tail-pinch',
  'bump-boop',
  'mini-chase',
  'toss-catch',
  'gossip-huddle',
]);

export const SESSION_EVENT_TYPES = Object.freeze([
  'session-start',
  'thinking',
  'streaming',
  'tool-call',
  'composer-send',
  'session-end',
  'session-abort',
  'session-error',
  'session-new',
  'session-switch',
  'long-reply',
  'rate-limit',
]);

const PROP_PAD_TOP = 74;
const PROP_PAD_SIDE = 32;
const PARACHUTE_DROP_CLEARANCE = 46;
const PARACHUTE_MAX_FALL_SPEED = 52;
export const STACK_HOLD_DURATION_S = 35.0;
const DASH_CHARGE_S = 0.22;
const DASH_BURST_S = 1.1;
const DASH_BRAKE_S = 0.36;
const FOCUS_MIGRATE_DEBOUNCE_MS = 200;
const MIGRATION_FLIGHT_S = 0.56;

export const COMPANION_STYLE_ID = 'dsh-obsidian-prism-companions-style';
export const FIXED_DT = 1 / 60;
export const MAX_DT = 0.05;
export const MAX_SUBSTEPS = 4;
export const GRAVITY = 980;
export const RESTITUTION = 0.34;
export const STACK_OVERLAP_PX = 20;
export const REPULSION_DIST_PX = 38;
export const RAIL_RIGHT_PAD = 24;
export const MAX_STACK_HEIGHT = 4;
export const RAINBOW_DURATION = 5.0;
export const STAGE_HEIGHT = 172;
export const STAGE_BOTTOM_OVERLAP = 8;
export const DEFAULT_PIXEL_SCALE = 3;

const MAX_PARTICLES = 120;
const DRAG_THRESHOLD_PX = 5;
const DOUBLE_CLICK_MS = 340;
const SPEECH_DURATION_S = 2.0;
const COMBO_WINDOW_MS = 2200;
const COMBO_THRESHOLD = 3;
const SLEEP_IDLE_S = 75;
const TYPING_REACT_COOLDOWN_MS = 2400;
const HARD_FLING_SPEED = 420;
const COMPOSER_CARD_SELECTORS = '[data-composer-card], [data-composer-box], .dsh-composer';
const COMPOSER_INPUT_SELECTORS = '[data-composer-input], textarea, [contenteditable="true"], [role="textbox"]';
const HERO_PHRASE = '探索未至之境';
const STAGE_Z_INDEX = 24;
const STACK_HOP_DELAY_S = 0.42;
const STACK_HOP_DUR_S = 0.36;
const SKY_LAUNCH_MIN_S = 3.2;
const SKY_LAUNCH_SPAN_S = 1.4;

export const KONAMI_SEQUENCE = Object.freeze([
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
]);

const ID_ALIASES = Object.freeze({
  whale: 'whale-chan',
  'whale-chan': 'whale-chan',
  deepseek: 'whale-chan',
  crab: 'coral-crab',
  'coral-crab': 'coral-crab',
  claude: 'coral-crab',
  'mini-whale': 'mini-whale',
  'mini-crab': 'mini-crab',
  'prism-jelly': 'mini-crab',
});

const COMPANION_CSS = `
.dsh-prism-companions-stage {
  position: fixed;
  pointer-events: none !important;
  overflow: visible;
  user-select: none;
  -webkit-user-select: none;
  opacity: 1 !important;
}
.dsh-prism-companions-fx {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none !important;
  display: block;
}
.dsh-prism-companion-actor {
  position: absolute;
  left: 0;
  top: 0;
  padding: 0;
  border: 0;
  background: transparent;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  outline: 0;
  z-index: 3;
  overflow: visible !important;
  contain: none !important;
  box-sizing: content-box !important;
  transform-origin: center bottom;
  will-change: transform;
  opacity: 1 !important;
}
.dsh-prism-companion-actor[data-dragging="true"] {
  cursor: grabbing;
  z-index: 6;
}
.dsh-prism-companion-actor:focus,
.dsh-prism-companion-actor:focus-visible {
  outline: 0 !important;
  box-shadow: none !important;
}
.dsh-prism-companion-actor::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 72%;
  height: 7px;
  transform: translateX(-50%);
  border-radius: 999px;
  background: radial-gradient(50% 50% at 50% 50%, rgba(0, 0, 0, 0.36), rgba(0, 0, 0, 0.12) 60%, transparent);
  pointer-events: none;
  z-index: 0;
}
.dsh-prism-companion-actor[data-airborne="true"]::after {
  opacity: 0.38;
  transform: translateX(-50%) scaleX(0.7);
}
.dsh-prism-companion-canvas {
  position: absolute;
  z-index: 1;
  display: block;
  max-width: none !important;
  max-height: none !important;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  pointer-events: none;
}
.dsh-prism-decor-hitbox {
  position: absolute;
  padding: 0;
  border: 0;
  background: transparent;
  pointer-events: auto;
  cursor: pointer;
  outline: 0;
  z-index: 0;
}
.dsh-prism-decor-hitbox:focus,
.dsh-prism-decor-hitbox:focus-visible {
  outline: 0 !important;
  box-shadow: none !important;
}
.dsh-prism-companion-bubble {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 6px);
  transform: translateX(-50%) translateY(0);
  padding: 3px 9px;
  border-radius: 999px;
  font: 600 11px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  white-space: nowrap;
  pointer-events: none;
  color: var(--dsh-prism-ink, #E8ECF4);
  background: color-mix(in srgb, var(--dsh-prism-surface, #171A22) 92%, transparent);
  border: 1px solid var(--dsh-prism-border, rgba(232, 236, 244, 0.18));
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
  z-index: 9;
  opacity: 0;
  transition: opacity 160ms ease, transform 160ms ease;
}
.dsh-prism-companion-bubble[data-visible="true"] {
  opacity: 1;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  transform: translateX(-50%) translateY(-2px);
}
.dsh-prism-companions-stage[data-rainbow="true"] .dsh-prism-companion-canvas {
  filter: drop-shadow(0 0 8px rgba(129, 140, 248, 0.65));
}
@media (prefers-reduced-motion: reduce) {
  .dsh-prism-companion-bubble {
    transition: none;
  }
}
`;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function resolveCompanionId(raw) {
  if (!raw) return 'whale-chan';
  const key = String(raw).trim().toLowerCase();
  return ID_ALIASES[key] ?? (COMPANION_IDS.includes(key) ? key : 'whale-chan');
}

function pickRandom(list, rng) {
  if (!Array.isArray(list) || list.length === 0) return '';
  const idx = Math.floor(rng() * list.length) % list.length;
  return list[Math.max(0, idx)];
}

function containsHeroPhrase(el) {
  return Boolean(el && String(el.textContent || '').includes(HERO_PHRASE));
}

function isElementVisible(el, win) {
  if (!el || el.isConnected === false) return false;
  if (el.hasAttribute?.('hidden')) return false;
  if (el.style?.display === 'none' || el.style?.visibility === 'hidden') return false;
  if (typeof win?.getComputedStyle === 'function') {
    try {
      const cs = win.getComputedStyle(el);
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
    } catch {
      // ignore
    }
  }
  return true;
}

function findDescendantComposerCard(el) {
  if (!el) return null;
  if (typeof el.querySelector === 'function') {
    try {
      const hit = el.querySelector(COMPOSER_CARD_SELECTORS);
      if (hit && hit.isConnected !== false && !containsHeroPhrase(hit)) return hit;
    } catch {
      // fall through
    }
  }
  const stack = Array.isArray(el.children) ? [...el.children] : Array.from(el.children || []);
  while (stack.length > 0) {
    const cur = stack.shift();
    if (!cur) continue;
    if (
      (cur.hasAttribute?.('data-composer-card') ||
        cur.hasAttribute?.('data-composer-box') ||
        cur.classList?.contains?.('dsh-composer')) &&
      !containsHeroPhrase(cur)
    ) {
      return cur;
    }
    if (cur.children) {
      for (const child of Array.from(cur.children)) stack.push(child);
    }
  }
  return null;
}

const FOREIGN_PET_COMPOSER_SELECTOR =
  '.pet-chat-composer, .pet-chat-input, .pet-chat-persona, [class*="pet-chat"], .dsh-pet-root, .dsh-pet-stage, .dsh-pet-chat, [data-dsh-pet]';

const FOREIGN_PET_SPRITE_SELECTOR =
  '.dsh-pet-root, .dsh-pet-stage, [data-dsh-pet]';

const PRISM_OVERLAY_ATTRS = [
  'data-dsh-whale-companions',
  'data-dsh-prism-decor-stage',
  'data-dsh-whale-migration',
  'data-dsh-prism-dock',
  'data-dsh-pets-dock',
  'data-prism-settings',
  'data-dsh-prism-layer',
  'data-dsh-prism-vial',
  'data-dsh-prism-vial-popover',
  'data-dsh-prism-composer-halo',
  'data-prism-crystal-overlay',
  'data-prism-effort-overlay',
  'data-ag-owned',
  'data-dsh-pet',
];

function isOwnOrPrismOverlayNode(node) {
  let cur = node;
  let steps = 0;
  while (cur && steps < 10) {
    if (cur.hasAttribute) {
      for (const attr of PRISM_OVERLAY_ATTRS) {
        if (cur.hasAttribute(attr)) return true;
      }
    }
    const cls = typeof cur.className === 'string' ? cur.className : '';
    if (
      cls &&
      /(?:^|\s)(?:dsh-prism-(?:companion|decor|dock|settings|effort|crystal)|dsh-pet-|ag-v2-|ag-cs-)/.test(cls)
    ) {
      return true;
    }
    cur = cur.parentElement || cur.parentNode || null;
    steps += 1;
  }
  return false;
}

function isOnlyOwnMutations(records) {
  if (!Array.isArray(records) || records.length === 0) return false;
  return records.every((rec) => {
    if (rec?.target && isOwnOrPrismOverlayNode(rec.target)) return true;
    if (rec?.type === 'childList') {
      const added = rec.addedNodes ? Array.from(rec.addedNodes) : [];
      const removed = rec.removedNodes ? Array.from(rec.removedNodes) : [];
      const touched = added.concat(removed);
      if (touched.length > 0 && touched.every(isOwnOrPrismOverlayNode)) return true;
    }
    return false;
  });
}

function setAttrIfChanged(el, key, val) {
  if (!el?.setAttribute) return;
  const next = String(val);
  if (el.getAttribute?.(key) !== next) el.setAttribute(key, next);
}

function setStyleIfChanged(el, key, val) {
  if (!el?.style) return;
  const next = String(val);
  if (el.style[key] !== next) el.style[key] = next;
}

export function isForeignPetElement(el) {
  if (!el || typeof el !== 'object') return false;
  if (typeof el.closest === 'function') {
    try {
      if (el.closest(FOREIGN_PET_COMPOSER_SELECTOR)) return true;
    } catch {
      // ignore minimal DOM quirks
    }
  }
  let cur = el;
  let steps = 0;
  while (cur && steps < 12) {
    const cls = String(cur.className || '');
    if (
      /(?:^|\s)(?:pet-chat-|dsh-pet-)/.test(cls) ||
      cur.hasAttribute?.('data-dsh-pet')
    ) {
      return true;
    }
    cur = cur.parentElement || cur.parentNode || null;
    steps += 1;
  }
  return false;
}

function isSearchOrSettingsInput(el) {
  if (isForeignPetElement(el)) return true;
  let cur = el;
  let steps = 0;
  while (cur && steps < 10) {
    if (
      cur.hasAttribute?.('data-prism-settings') ||
      cur.classList?.contains?.('dsh-prism-settings') ||
      cur.classList?.contains?.('dsh-prism-dock') ||
      cur.getAttribute?.('role') === 'search' ||
      cur.getAttribute?.('type') === 'search'
    ) {
      return true;
    }
    const ph = String(cur.getAttribute?.('placeholder') || '');
    if (/搜索|search|filter|查找/i.test(ph)) return true;
    cur = cur.parentElement || cur.parentNode || null;
    steps += 1;
  }
  return false;
}

function resolveEnclosingComposerCard(inputEl) {
  if (!inputEl || isForeignPetElement(inputEl) || isSearchOrSettingsInput(inputEl)) return null;
  let cur = inputEl;
  let fallback = null;
  let steps = 0;
  while (cur && steps < 12) {
    if (
      (cur.hasAttribute?.('data-composer-card') ||
        cur.hasAttribute?.('data-composer-box') ||
        cur.classList?.contains?.('dsh-composer')) &&
      !containsHeroPhrase(cur)
    ) {
      return cur;
    }
    if (cur.hasAttribute?.('data-composer-seat')) {
      const inner = findDescendantComposerCard(cur);
      if (inner) return inner;
      if (!containsHeroPhrase(cur)) return cur;
    }
    const rect = cur.getBoundingClientRect?.();
    if (!fallback && rect && rect.width >= 150 && rect.height >= 44 && rect.height <= 340) {
      const cls = String(cur.className || '').toLowerCase();
      if (/composer|inputbar|input-bar|editor/.test(cls)) {
        return cur;
      }
      if (cur.tagName === 'FORM' || cur.parentElement?.hasAttribute?.('data-sidebar-right-panel')) {
        fallback = cur;
      }
    }
    cur = cur.parentElement || cur.parentNode || null;
    steps += 1;
  }
  return fallback;
}

function findComposerFromEventTarget(target, doc) {
  if (!target || typeof target !== 'object' || isForeignPetElement(target)) return null;
  let cur = target;
  let steps = 0;
  while (cur && steps < 18) {
    if (
      (cur.hasAttribute?.('data-composer-card') ||
        cur.hasAttribute?.('data-composer-box') ||
        cur.classList?.contains?.('dsh-composer')) &&
      !containsHeroPhrase(cur)
    ) {
      return cur;
    }
    if (cur.hasAttribute?.('data-composer-seat')) {
      const inner = findDescendantComposerCard(cur);
      if (inner) return inner;
      if (!containsHeroPhrase(cur)) return cur;
    }
    if (
      cur.hasAttribute?.('data-composer-input') ||
      cur.tagName === 'TEXTAREA' ||
      cur.getAttribute?.('contenteditable') === 'true' ||
      cur.getAttribute?.('role') === 'textbox'
    ) {
      const resolved = resolveEnclosingComposerCard(cur);
      if (resolved) return resolved;
    }
    cur = cur.parentElement || cur.parentNode || null;
    steps += 1;
  }
  void doc;
  return null;
}

function findComposerElement(doc, explicitTarget = null) {
  if (explicitTarget && explicitTarget.isConnected !== false && !isForeignPetElement(explicitTarget)) {
    if (!containsHeroPhrase(explicitTarget)) {
      return findDescendantComposerCard(explicitTarget) || explicitTarget;
    }
    const inner = findDescendantComposerCard(explicitTarget);
    if (inner && !isForeignPetElement(inner)) return inner;
  }
  if (!doc) return null;
  if (typeof doc.querySelectorAll === 'function') {
    try {
      for (const el of doc.querySelectorAll(COMPOSER_CARD_SELECTORS)) {
        if (el && el.isConnected !== false && !containsHeroPhrase(el) && !isForeignPetElement(el)) return el;
      }
    } catch {
      // ignore
    }
  }
  if (typeof doc.querySelector === 'function') {
    try {
      const direct = doc.querySelector(COMPOSER_CARD_SELECTORS);
      if (direct && direct.isConnected !== false && !containsHeroPhrase(direct) && !isForeignPetElement(direct)) return direct;
    } catch {
      // ignore
    }
  }
  if (typeof doc.querySelectorAll === 'function') {
    try {
      for (const seat of doc.querySelectorAll('[data-composer-seat]')) {
        if (!seat || seat.isConnected === false || isForeignPetElement(seat)) continue;
        const inner = findDescendantComposerCard(seat);
        if (inner && !isForeignPetElement(inner)) return inner;
        if (!containsHeroPhrase(seat)) return seat;
      }
      for (const inp of doc.querySelectorAll(COMPOSER_INPUT_SELECTORS)) {
        if (!inp || inp.isConnected === false || isForeignPetElement(inp)) continue;
        const resolved = resolveEnclosingComposerCard(inp);
        if (resolved && !isForeignPetElement(resolved)) return resolved;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

function ensureCompanionStyle(doc) {
  if (!doc?.createElement) return null;
  const existing = doc.getElementById?.(COMPANION_STYLE_ID);
  if (existing) return existing;
  const styleEl = doc.createElement('style');
  styleEl.id = COMPANION_STYLE_ID;
  styleEl.textContent = COMPANION_CSS;
  (doc.head || doc.documentElement)?.appendChild?.(styleEl);
  return styleEl;
}

function releaseCompanionStyle(doc) {
  const existing = doc?.getElementById?.(COMPANION_STYLE_ID);
  existing?.remove?.();
}

function isEditableEventTarget(target) {
  if (!target) return false;
  const tag = String(target.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  if (target.getAttribute?.('contenteditable') === 'true') return true;
  return false;
}

/* -------------------------------------------------------------------------- */
/* Headless 2D physics & behavior rig (deterministic & unit-test friendly)    */
/* -------------------------------------------------------------------------- */

export function createCompanionRig(opts = {}) {
  const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
  const getHour = typeof opts.getHour === 'function' ? opts.getHour : () => new Date().getHours();
  let railWidth = Math.max(180, Number(opts.railWidth) || 640);
  const floorY = STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP;

  let reducedMotion = Boolean(opts.reducedMotion);
  let heroRightOnly = false;
  let actorScale = 1.0;
  let accumulator = 0;
  let elapsed = 0;
  let rainbowTimer = 0;
  let carnivalTimer = 0;
  let maxStackHeight = 1;
  let idleTime = 0;
  let autoChoreoTimer = 15 + rng() * 8;
  let stackSequence = null;
  let activeSkit = null;
  let avoidZones = [];
  let avoidWaveCooldown = 0;
  let particles = [];
  let pointerX = null;
  let pointerY = null;
  let lastClickByActor = new Map();
  let konamiProgress = 0;
  let lastTypingReactAt = -99999;
  let sessionMode = 'idle'; // idle | thinking | streaming | tool-call | rate-limit
  let sessionModeTimer = 0;
  let lastSessionEvent = '';
  let congaTimer = 0;
  let paperPlanes = [];
  const onFootStep = typeof opts.onFootStep === 'function' ? opts.onFootStep : null;

  const actors = COMPANION_IDS.map((id, idx) => {
    const meta = COMPANION_META[id];
    const w = meta.width * meta.pixelScale;
    const h = meta.height * meta.pixelScale;
    const startFrac = [0.24, 0.72, 0.36, 0.60][idx] ?? 0.5;
    const x = clamp(railWidth * startFrac, w * 0.5 + 8, railWidth - w * 0.5 - RAIL_RIGHT_PAD);
    return {
      id,
      name: meta.name,
      role: meta.role,
      parent: meta.parent || null,
      w,
      h,
      pixelScale: meta.pixelScale,
      x,
      y: floorY,
      vx: 0,
      vy: 0,
      facing: id === 'whale-chan' || id === 'mini-whale' ? -1 : 1,
      facingCooldown: 0,
      grounded: true,
      dragging: false,
      dragOffsetX: 0,
      dragOffsetY: 0,
      state: 'idle',
      stateTimer: 1.5 + rng() * 2.5,
      animPhase: rng() * Math.PI * 2,
      blinkTimer: 2 + rng() * 3.5,
      blinking: false,
      scaleX: 1,
      scaleY: 1,
      rotDeg: 0,
      flyTimer: 0,
      flyBaseY: floorY - 56,
      flyPhase: idx * 1.4,
      dizzyTimer: 0,
      zoomiesTimer: 0,
      dashPhase: '',
      dashTimer: 0,
      dashBurstDur: DASH_BURST_S,
      dashDir: 1,
      dashAlpha: 0,
      danceTimer: 0,
      parachuting: false,
      parachuteTimer: 0,
      parachuteAge: 0,
      demoProp: '',
      demoPropTimer: 0,
      wandTimer: 0,
      alertTimer: 0,
      shadesTimer: 0,
      sleepMode: false,
      riderOf: null,
      stackHoldTimer: 0,
      mountIntent: null,
      emotion: '',
      emotionTimer: 0,
      skyLaunchTimer: 0,
      skyLaunched: false,
      skyReturnX: x,
      quote: '',
      quoteTimer: 0,
      clickTimes: [],
      particleCooldown: 0,
      footPuffCooldown: 0,
    };
  });

  const actorMap = new Map(actors.map((a) => [a.id, a]));

  function getActor(id) {
    return actorMap.get(resolveCompanionId(id)) ?? actors[0];
  }

  function spawnParticle(p) {
    if (reducedMotion && p.kind !== 'glyph') return;
    if (particles.length >= MAX_PARTICLES) {
      particles.shift();
    }
    particles.push({
      x: p.x ?? 0,
      y: p.y ?? 0,
      vx: p.vx ?? 0,
      vy: p.vy ?? 0,
      gravity: p.gravity ?? 0,
      life: p.life ?? 0.8,
      maxLife: p.life ?? 0.8,
      size: p.size ?? 4,
      color: p.color ?? '#93C5FD',
      alpha: p.alpha ?? 1,
      rot: p.rot ?? 0,
      vrot: p.vrot ?? 0,
      kind: p.kind ?? 'drop',
      glyph: p.glyph ?? '✦',
    });
  }

  function emitSpout(actor, count = 10) {
    const cx = actor.x + (actor.facing >= 0 ? -4 : 4);
    const cy = actor.y - actor.h + 4;
    for (let i = 0; i < count; i += 1) {
      const spread = (rng() - 0.5) * 90;
      const isBubble = i % 3 === 0;
      spawnParticle({
        x: cx,
        y: cy,
        vx: spread,
        vy: -(120 + rng() * 110),
        gravity: isBubble ? -40 : 280,
        life: 0.55 + rng() * 0.45,
        size: isBubble ? 3.5 + rng() * 2.5 : 3,
        color: isBubble ? '#E0F2FE' : RAINBOW_COLORS[i % 2 === 0 ? 0 : 1],
        kind: isBubble ? 'bubble' : 'drop',
      });
    }
  }

  function emitSparks(actor, count = 7, color = '#FDBA74') {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + rng() * 0.4;
      const spd = 45 + rng() * 75;
      spawnParticle({
        x: actor.x,
        y: actor.y - actor.h * 0.55,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 35,
        gravity: 160,
        life: 0.35 + rng() * 0.25,
        size: 3.2,
        color: i % 2 === 0 ? color : '#FDE68A',
        rot: rng() * Math.PI,
        vrot: (rng() - 0.5) * 8,
        kind: 'spark',
      });
    }
  }

  function emitConfetti(count = 26) {
    for (let i = 0; i < count; i += 1) {
      spawnParticle({
        x: 24 + rng() * Math.max(80, railWidth - 48),
        y: 10 + rng() * 26,
        vx: (rng() - 0.5) * 140,
        vy: -(60 + rng() * 120),
        gravity: 190,
        life: 1.4 + rng() * 1.1,
        size: 4 + rng() * 2.5,
        color: RAINBOW_COLORS[i % RAINBOW_COLORS.length],
        rot: rng() * Math.PI,
        vrot: (rng() - 0.5) * 10,
        kind: 'confetti',
      });
    }
  }

  function emitGlyph(actor, glyph, color = '#F9A8D4', dy = -12) {
    spawnParticle({
      x: actor.x + (rng() - 0.5) * 18,
      y: actor.y - actor.h + dy,
      vx: (rng() - 0.5) * 20,
      vy: -(28 + rng() * 18),
      gravity: 0,
      life: 1.05,
      size: 11 + rng() * 3,
      color,
      kind: 'glyph',
      glyph,
    });
  }

  function emitPuff(actor, color = 'rgba(226, 232, 240, 0.55)') {
    spawnParticle({
      x: actor.x - actor.facing * (actor.w * 0.35),
      y: actor.y - 4,
      vx: -actor.facing * (18 + rng() * 20),
      vy: -(12 + rng() * 14),
      gravity: 0,
      life: 0.42,
      size: 3.5 + rng() * 2,
      color,
      alpha: 0.65,
      kind: 'puff',
    });
  }

  function showQuote(actor, text, duration = SPEECH_DURATION_S) {
    if (!actor || !text) return;
    actor.quote = String(text);
    actor.quoteTimer = duration;
  }

  function wakeAll(showLine = false) {
    idleTime = 0;
    for (const a of actors) {
      if (a.sleepMode || a.state === 'sleep') {
        a.sleepMode = false;
        a.state = 'idle';
        a.stateTimer = 1.6 + rng() * 2;
        if (showLine && a.role === 'main') {
          const greeting = getTimeGreetingPool(getHour());
          showQuote(a, greeting ? pickRandom(greeting, rng) : COMPANION_QUOTES.wake);
        }
      }
    }
  }

  function startDash(actor, burstDur = DASH_BURST_S) {
    actor.sleepMode = false;
    actor.riderOf = null;
    actor.mountIntent = null;
    actor.stackHoldTimer = 0;
    actor.parachuting = false;
    actor.parachuteTimer = 0;
    actor.dashDir = actor.facing >= 0 ? 1 : -1;
    actor.dashPhase = 'charge';
    actor.dashTimer = DASH_CHARGE_S;
    actor.dashBurstDur = Math.max(0.5, burstDur);
    actor.dashAlpha = 0.25;
    actor.zoomiesTimer = DASH_CHARGE_S + actor.dashBurstDur + DASH_BRAKE_S;
    actor.state = 'run';
    actor.stateTimer = actor.zoomiesTimer;
    actor.vx = 0;
    actor.scaleX = 1.2;
    actor.scaleY = 0.78;
    emitSparks(actor, 6, '#FDE047');
  }

  function triggerZoomies(actor) {
    startDash(actor, DASH_BURST_S);
    showQuote(actor, pickRandom(COMPANION_QUOTES.zoomies, rng), 2.4);
  }

  function triggerSpecialTrick(id) {
    const actor = getActor(id);
    wakeAll(false);
    actor.riderOf = null;
    if (actor.id === 'whale-chan') {
      actor.state = 'fly';
      actor.flyTimer = 3.2;
      actor.flyBaseY = Math.max(actor.h + 14, floorY - 62);
      actor.vy = -260;
      actor.vx = actor.facing * 95;
      actor.grounded = false;
      actor.scaleX = 0.84;
      actor.scaleY = 1.22;
      emitSpout(actor, 16);
      emitGlyph(actor, '✦', '#7DD3FC');
      showQuote(actor, '✦', 2.4);
    } else if (actor.id === 'coral-crab') {
      actor.state = 'snip';
      actor.stateTimer = 1.4;
      actor.vy = -290;
      actor.grounded = false;
      actor.rotDeg = 360;
      actor.scaleX = 0.82;
      actor.scaleY = 1.24;
      emitSparks(actor, 12, '#FB7185');
      emitGlyph(actor, '♪', '#FDE68A');
      showQuote(actor, '♪', 2.2);
    } else if (actor.id === 'mini-whale') {
      actor.state = 'fly';
      actor.flyTimer = 2.8;
      actor.flyBaseY = Math.max(actor.h + 12, floorY - 66);
      actor.grounded = false;
      emitSpout(actor, 12);
      emitGlyph(actor, '♡', '#F9A8D4');
      showQuote(actor, 'o°', 2.0);
    } else {
      actor.zoomiesTimer = 2.2;
      actor.state = 'run';
      actor.stateTimer = 2.2;
      actor.vx = (actor.facing || 1) * 245;
      actor.vy = -170;
      actor.grounded = false;
      emitSparks(actor, 9, '#FDBA74');
      showQuote(actor, '>>>', 2.0);
    }
  }

  function poke(id = 'whale-chan', nowMs = elapsed * 1000) {
    const actor = getActor(id);
    wakeAll(false);
    actor.riderOf = null;
    actor.dizzyTimer = 0;

    // Rapid-click combo check
    actor.clickTimes = actor.clickTimes.filter((t) => nowMs - t <= COMBO_WINDOW_MS);
    actor.clickTimes.push(nowMs);
    if (actor.clickTimes.length >= COMBO_THRESHOLD) {
      actor.clickTimes = [];
      triggerZoomies(actor);
      return;
    }

    const prevClick = lastClickByActor.get(actor.id) ?? -99999;
    lastClickByActor.set(actor.id, nowMs);
    if (nowMs - prevClick <= DOUBLE_CLICK_MS && actor.clickTimes.length >= 2) {
      triggerSpecialTrick(actor.id);
      return;
    }

    actor.vy = -(195 + rng() * 65);
    actor.grounded = false;
    actor.scaleX = 0.84;
    actor.scaleY = 1.22;
    if (actor.id === 'whale-chan' || actor.id === 'mini-whale') {
      actor.state = 'spout';
      actor.stateTimer = 0.9;
      emitSpout(actor, actor.role === 'main' ? 10 : 6);
      emitGlyph(actor, '♡', '#F9A8D4');
    } else {
      actor.state = 'snip';
      actor.stateTimer = 0.85;
      emitSparks(actor, actor.role === 'main' ? 7 : 5);
      emitGlyph(actor, '✦', '#FDE68A');
    }
    const greeting = actor.role === 'main' && rng() < 0.2 ? getTimeGreetingPool(getHour()) : null;
    const pool = greeting ?? COMPANION_QUOTES[actor.id] ?? COMPANION_QUOTES['whale-chan'];
    showQuote(actor, pickRandom(pool, rng));
  }

  function triggerRainbow() {
    wakeAll(false);
    rainbowTimer = RAINBOW_DURATION;
    maxStackHeight = Math.max(maxStackHeight, 4);
    for (let i = 0; i < actors.length; i += 1) {
      const a = actors[i];
      a.riderOf = null;
      a.danceTimer = RAINBOW_DURATION;
      a.state = i >= 2 ? 'fly' : 'dance';
      a.flyTimer = i >= 2 ? RAINBOW_DURATION : 0;
      a.flyBaseY = Math.max(a.h + 12, floorY - 58 - (i - 2) * 14);
      a.vy = -(180 + i * 28);
      a.grounded = false;
    }
    showQuote(actors[0], COMPANION_QUOTES.rainbow, 3.2);
    emitConfetti(32);
  }

  function triggerFlight() {
    wakeAll(false);
    const dur = 3.8;
    for (let i = 0; i < actors.length; i += 1) {
      const a = actors[i];
      a.riderOf = null;
      a.state = 'fly';
      a.flyTimer = dur;
      a.flyBaseY = Math.max(a.h + 12, floorY - (48 + i * 12));
      a.flyPhase = i * 1.1;
      a.vx = (i % 2 === 0 ? 1 : -1) * (58 + i * 10);
      a.grounded = false;
      emitSparks(a, 6, RAINBOW_COLORS[i % RAINBOW_COLORS.length]);
    }
    showQuote(actors[0], pickRandom(COMPANION_QUOTES.flight, rng), 2.8);
  }

  function triggerSkyLaunch(carrier, rider) {
    const dur = SKY_LAUNCH_MIN_S + rng() * SKY_LAUNCH_SPAN_S; // 3.2 - 4.6s round-trip!
    const launchX = carrier.x;
    for (const target of [carrier, rider]) {
      target.riderOf = null;
      target.stackHoldTimer = 0;
      target.flyTimer = 0;
      target.parachuting = false;
      target.parachuteTimer = 0;
      target.dashPhase = '';
      target.dashAlpha = 0;
      target.skyLaunchTimer = dur;
      target.skyLaunched = true;
      target.skyReturnX = clamp(
        launchX + (target === rider ? 18 : -18),
        target.w * 0.5 * actorScale + 12,
        Math.max(target.w * 0.5 * actorScale + 12, railWidth - target.w * 0.5 * actorScale - RAIL_RIGHT_PAD),
      );
      target.vy = -520;
      target.vx = (target === rider ? 20 : -20);
      target.grounded = false;
      target.state = 'fly';
      target.stateTimer = dur;
      emitSparks(target, 10, '#FDE047');
    }
    emitGlyph(carrier, '↑', '#67E8F9', -18);
  }

  function setAvoidZones(zones) {
    avoidZones = Array.isArray(zones)
      ? zones.filter((z) => z && Number.isFinite(z.x0) && Number.isFinite(z.x1) && z.x1 > z.x0)
      : [];
  }

  function startMountApproach(rider, host, holdDuration = 28.0) {
    if (!rider || !host || rider.id === host.id) return false;
    if (rider.dragging || host.dragging || rider.sleepMode || host.flyTimer > 0 || host.skyLaunched) return false;
    if (getDirectRider(host.id, rider.id) || wouldCreateCycle(rider.id, host.id)) return false;
    rider.riderOf = null;
    rider.stackHoldTimer = 0;
    rider.flyTimer = 0;
    rider.parachuting = false;
    rider.parachuteTimer = 0;
    rider.dashPhase = '';
    rider.dashAlpha = 0;
    rider.mountIntent = {
      hostId: host.id,
      phase: 'approach',
      startX: rider.x,
      startY: rider.y,
      t: 0,
      dur: 0.34,
      holdDuration,
      elapsed: 0,
    };
    rider.state = 'run';
    setFacing(rider, host.x >= rider.x ? 1 : -1, true);
    return true;
  }

  function triggerEmotion(emotion, actorId = 'whale-chan') {
    if (!EMOTION_IDS.includes(emotion)) return false;
    const a = getActor(actorId);
    wakeAll(false);
    a.emotion = emotion;
    if (emotion === 'tantrum') {
      a.emotionTimer = 2.2;
      a.vy = -125;
      a.grounded = false;
      a.scaleX = 1.2;
      a.scaleY = 0.82;
      a.state = a.id.includes('crab') ? 'snip' : 'spout';
      a.stateTimer = 1.2;
      emitSparks(a, 6, '#EF4444');
      showQuote(a, pickRandom(COMPANION_QUOTES.tantrum, rng), 2.1);
    } else if (emotion === 'shy') {
      a.emotionTimer = 2.4;
      a.vx *= 0.2;
      a.scaleX = 0.9;
      a.scaleY = 0.92;
      a.facing = -a.facing;
      a.state = 'idle';
      a.stateTimer = 2.0;
      showQuote(a, pickRandom(COMPANION_QUOTES.shy, rng), 2.2);
    } else if (emotion === 'stretch') {
      a.emotionTimer = 2.2;
      a.vx = 0;
      a.scaleX = 1.24;
      a.scaleY = 0.78;
      a.state = 'idle';
      a.stateTimer = 2.0;
      emitGlyph(a, 'z', '#93C5FD', -8);
      showQuote(a, pickRandom(COMPANION_QUOTES.stretch, rng), 2.0);
    } else if (emotion === 'shock') {
      a.emotionTimer = 1.8;
      a.vy = -155;
      a.vx = -(a.facing || 1) * 90;
      a.grounded = false;
      a.scaleX = 0.82;
      a.scaleY = 1.24;
      a.state = 'idle';
      a.stateTimer = 1.2;
      emitGlyph(a, '!', '#FDE047', -12);
      showQuote(a, pickRandom(COMPANION_QUOTES.shock, rng), 1.8);
    } else if (emotion === 'smug') {
      a.emotionTimer = 2.8;
      a.shadesTimer = Math.max(a.shadesTimer, 2.8);
      a.vx = (a.facing || 1) * 32;
      a.state = 'walk';
      a.stateTimer = 2.4;
      emitGlyph(a, '✦', '#FEF08A', -10);
      showQuote(a, pickRandom(COMPANION_QUOTES.smug, rng), 2.2);
    }
    return true;
  }

  function triggerSkit(kind) {
    if (!SKIT_IDS.includes(kind)) return false;
    wakeAll(false);
    stackSequence = null;
    for (const a of actors) {
      a.mountIntent = null;
      a.riderOf = null;
      a.stackHoldTimer = 0;
      a.flyTimer = 0;
      a.dashPhase = '';
      a.dashAlpha = 0;
      a.parachuting = false;
      a.parachuteTimer = 0;
    }
    const whale = getActor('whale-chan');
    const crab = getActor('coral-crab');
    const miniW = getActor('mini-whale');
    const miniC = getActor('mini-crab');
    activeSkit = { kind, elapsed: 0, stage: 0 };

    if (kind === 'tail-pinch') {
      activeSkit.actors = [crab.id, whale.id];
      showQuote(crab, '嘿嘿~', 1.4);
    } else if (kind === 'bump-boop') {
      activeSkit.actors = [whale.id, crab.id];
      activeSkit.midX = clamp((whale.x + crab.x) * 0.5, railWidth * 0.3, railWidth * 0.7);
      showQuote(whale, '冲鸭!', 1.1);
      showQuote(crab, '冲鸭!', 1.1);
    } else if (kind === 'mini-chase') {
      const dir = miniC.x < railWidth * 0.5 ? 1 : -1;
      activeSkit.actors = [miniC.id, crab.id];
      activeSkit.dir = dir;
      showQuote(miniC, COMPANION_QUOTES.miniChase[0], 2.2);
      showQuote(crab, COMPANION_QUOTES.miniChase[1], 2.2);
    } else if (kind === 'toss-catch') {
      activeSkit.actors = [whale.id, miniW.id];
      showQuote(whale, COMPANION_QUOTES.tossCatch[0], 1.8);
    } else if (kind === 'gossip-huddle') {
      activeSkit.actors = [whale.id, crab.id, miniW.id, miniC.id];
      activeSkit.centerX = heroRightOnly && railWidth >= 420 ? railWidth * 0.72 : railWidth * 0.5;
      showQuote(whale, COMPANION_QUOTES.gossip[0], 1.8);
    }
    return true;
  }

  function stepActiveSkit(dt) {
    if (!activeSkit) return;
    if (actors.some((a) => activeSkit.actors?.includes(a.id) && (a.dragging || a.sleepMode || a.skyLaunched))) {
      activeSkit = null;
      return;
    }
    activeSkit.elapsed += dt;
    const t = activeSkit.elapsed;
    const whale = getActor('whale-chan');
    const crab = getActor('coral-crab');
    const miniW = getActor('mini-whale');
    const miniC = getActor('mini-crab');

    if (activeSkit.kind === 'tail-pinch') {
      const tailX = whale.x - whale.facing * (whale.w * 0.48 * actorScale);
      if (activeSkit.stage === 0) {
        const dx = tailX - crab.x;
        crab.facing = dx >= 0 ? 1 : -1;
        crab.vx = Math.sign(dx || 1) * 145;
        crab.state = 'run';
        if (Math.abs(dx) < 28 || t > 1.8) {
          activeSkit.stage = 1;
          activeSkit.stageAt = t;
          crab.vx = 0;
          crab.state = 'snip';
          emitSparks(crab, 8, '#FB7185');
          whale.emotion = 'shock';
          whale.emotionTimer = 1.6;
          whale.vy = -215;
          whale.grounded = false;
          whale.scaleX = 0.84;
          whale.scaleY = 1.24;
          emitSpout(whale, 14);
          showQuote(whale, COMPANION_QUOTES.tailPinch[0], 2.0);
        }
      } else if (activeSkit.stage === 1 && t - activeSkit.stageAt > 0.55) {
        activeSkit.stage = 2;
        activeSkit.stageAt = t;
        crab.emotion = 'shy';
        crab.emotionTimer = 1.8;
        crab.vx = (crab.x < whale.x ? -1 : 1) * 125;
        crab.state = 'run';
        emitGlyph(crab, '💦', '#7DD3FC', -10);
        showQuote(crab, COMPANION_QUOTES.tailPinch[1], 1.8);
      } else if (activeSkit.stage === 2 && t - activeSkit.stageAt > 1.4) {
        crab.vx = 0;
        crab.state = 'idle';
        activeSkit = null;
      }
    } else if (activeSkit.kind === 'bump-boop') {
      const mid = activeSkit.midX ?? railWidth * 0.5;
      if (activeSkit.stage === 0) {
        whale.vx = Math.sign(mid - whale.x || 1) * 155;
        crab.vx = Math.sign(mid - crab.x || -1) * 155;
        whale.state = 'run';
        crab.state = 'run';
        if (Math.abs(whale.x - crab.x) < 42 * actorScale || t > 1.8) {
          activeSkit.stage = 1;
          activeSkit.stageAt = t;
          const dir = whale.x <= crab.x ? -1 : 1;
          whale.vx = dir * 130;
          crab.vx = -dir * 130;
          whale.vy = -125;
          crab.vy = -125;
          whale.grounded = false;
          crab.grounded = false;
          whale.dizzyTimer = 0.9;
          crab.dizzyTimer = 0.9;
          whale.state = 'dizzy';
          crab.state = 'dizzy';
          emitSparks(whale, 7, '#FDE047');
          showQuote(whale, COMPANION_QUOTES.bumpBoop[0], 1.4);
          showQuote(crab, COMPANION_QUOTES.bumpBoop[1], 1.8);
        }
      } else if (t - activeSkit.stageAt > 1.2) {
        emitGlyph(whale, '♡', '#F9A8D4', -10);
        emitGlyph(crab, '♡', '#F9A8D4', -10);
        whale.vx = 0;
        crab.vx = 0;
        activeSkit = null;
      }
    } else if (activeSkit.kind === 'mini-chase') {
      const dir = activeSkit.dir || 1;
      if (t < 2.3) {
        miniC.facing = dir;
        crab.facing = dir;
        miniC.vx = dir * 168;
        crab.vx = dir * 142;
        miniC.state = 'run';
        crab.state = 'run';
        if (rng() < 0.08) emitGlyph(miniC, '✦', '#FDE047', -6);
        if (rng() < 0.06) emitGlyph(crab, '💧', '#7DD3FC', -10);
      } else {
        miniC.vx = 0;
        crab.vx = 0;
        crab.emotion = 'stretch';
        crab.emotionTimer = 1.6;
        miniC.emotion = 'smug';
        miniC.emotionTimer = 1.6;
        activeSkit = null;
      }
    } else if (activeSkit.kind === 'toss-catch') {
      if (activeSkit.stage === 0) {
        const dx = whale.x - miniW.x;
        miniW.vx = Math.sign(dx || 1) * 145;
        miniW.state = 'run';
        if (Math.abs(dx) < 34 * actorScale || t > 1.6) {
          activeSkit.stage = 1;
          activeSkit.stageAt = t;
          miniW.vx = (rng() < 0.5 ? -1 : 1) * 28;
          miniW.vy = -290;
          miniW.y = Math.min(miniW.y, floorY - 12);
          miniW.grounded = false;
          miniW.parachuting = true;
          miniW.parachuteTimer = 4.6;
          miniW.parachuteAge = 0;
          whale.scaleX = 0.86;
          whale.scaleY = 1.18;
          emitGlyph(miniW, '↑', '#67E8F9', -12);
          showQuote(miniW, COMPANION_QUOTES.tossCatch[1], 1.8);
        }
      } else if (t - activeSkit.stageAt > 1.6) {
        activeSkit = null;
      }
    } else if (activeSkit.kind === 'gossip-huddle') {
      const cx = activeSkit.centerX ?? railWidth * 0.5;
      const targets = [cx - 56, cx + 56, cx - 22, cx + 22];
      const list = [whale, crab, miniW, miniC];
      if (activeSkit.stage === 0) {
        let arrived = 0;
        list.forEach((a, i) => {
          const dx = targets[i] - a.x;
          if (Math.abs(dx) > 10) {
            a.vx = Math.sign(dx) * 95;
            a.state = 'walk';
          } else {
            a.vx = 0;
            a.facing = a.x <= cx ? 1 : -1;
            a.state = 'idle';
            arrived += 1;
          }
        });
        if (arrived >= 4 || t > 2.2) {
          activeSkit.stage = 1;
          activeSkit.stageAt = t;
          showQuote(crab, COMPANION_QUOTES.gossip[1], 1.6);
          emitGlyph(whale, '…', '#C4B5FD', -10);
          emitGlyph(crab, '?!', '#FDE047', -10);
        }
      } else if (activeSkit.stage === 1 && t - activeSkit.stageAt > 1.3) {
        activeSkit.stage = 2;
        activeSkit.stageAt = t;
        showQuote(miniW, COMPANION_QUOTES.gossip[2], 1.4);
        showQuote(miniC, COMPANION_QUOTES.gossip[3], 1.4);
        list.forEach((a) => {
          a.vy = -(150 + rng() * 35);
          a.grounded = false;
          a.state = 'dance';
          a.danceTimer = 2.0;
        });
        emitConfetti(18);
      } else if (activeSkit.stage === 2 && t - activeSkit.stageAt > 1.0) {
        activeSkit = null;
      }
    }
  }

  function triggerStackTower() {
    wakeAll(false);
    activeSkit = null;
    // Clean bottom-to-top order: whale-chan -> coral-crab -> mini-whale -> mini-crab
    // ZERO teleporting: every pet leaps from its ACTUAL current (x, y)!
    const orderIds = ['whale-chan', 'coral-crab', 'mini-whale', 'mini-crab'];
    const ordered = orderIds.map((id) => actorMap.get(id)).filter(Boolean);
    const whale = ordered[0];
    const baseX = heroRightOnly && railWidth >= 420
      ? clamp(whale.x, railWidth * 0.56, Math.max(railWidth * 0.56, railWidth - 76))
      : clamp(whale.x, 84, Math.max(84, railWidth - 84));

    ordered.forEach((a) => {
      a.dragging = false;
      a.riderOf = null;
      a.mountIntent = null;
      a.stackHoldTimer = 0;
      a.parachuting = false;
      a.parachuteTimer = 0;
      a.dashPhase = '';
      a.dashAlpha = 0;
      a.flyTimer = 0;
      a.zoomiesTimer = 0;
      a.dizzyTimer = 0;
      a.skyLaunchTimer = 0;
      a.skyLaunched = false;
      a.vx = 0;
      a.vy = 0;
      a.grounded = true;
      a.y = floorY;
      a.state = 'idle';
      a.stateTimer = STACK_HOLD_DURATION_S;
    });
    whale.x = baseX;

    // Choreographed staggered run-up + parabolic hop from each pet's real position!
    const hops = [];
    let targetY = floorY - Math.max(18, ordered[0].h - STACK_OVERLAP_PX) * actorScale;
    for (let i = 1; i < ordered.length; i += 1) {
      hops.push({
        actorId: ordered[i].id,
        hostId: ordered[i - 1].id,
        startAt: (i - 1) * 0.36 + 0.08,
        dur: STACK_HOP_DUR_S,
        sx: ordered[i].x,
        sy: ordered[i].y,
        tx: baseX,
        ty: targetY,
        started: false,
        done: false,
      });
      targetY -= Math.max(18, ordered[i].h - STACK_OVERLAP_PX) * actorScale;
    }
    stackSequence = { elapsed: 0, baseX, hops };
    maxStackHeight = 4;
    rainbowTimer = RAINBOW_DURATION;
    emitConfetti(28);
  }

  function triggerUnstack() {
    stackSequence = null;
    activeSkit = null;
    let any = false;
    for (const a of actors) {
      a.mountIntent = null;
      if (a.riderOf) {
        a.riderOf = null;
        a.stackHoldTimer = 0;
        a.vy = -(135 + rng() * 55);
        a.vx = (rng() < 0.5 ? -1 : 1) * (50 + rng() * 30);
        a.grounded = false;
        a.state = 'idle';
        a.stateTimer = 1.2;
        any = true;
      }
    }
    maxStackHeight = 1;
    return any;
  }

  function triggerCarnival() {
    carnivalTimer = 6.5;
    rainbowTimer = Math.max(rainbowTimer, 6.5);
    triggerFlight();
    for (const a of actors) {
      a.danceTimer = 6.5;
      a.flyTimer = 6.5;
    }
    showQuote(actors[1], COMPANION_QUOTES.carnival, 3.8);
    emitConfetti(42);
  }

  function triggerSleepToggle() {
    const allSleeping = actors.every((a) => a.sleepMode);
    if (allSleeping) {
      wakeAll(true);
      return false;
    }
    for (const a of actors) {
      a.riderOf = null;
      a.mountIntent = null;
      a.flyTimer = 0;
      a.zoomiesTimer = 0;
      a.danceTimer = 0;
      a.parachuting = false;
      a.parachuteTimer = 0;
      a.vx = 0;
      a.sleepMode = true;
      a.state = 'sleep';
      a.stateTimer = 9999;
    }
    showQuote(actors[0], COMPANION_QUOTES.sleep, 2.2);
    return true;
  }

  function resolveActiveProp(a) {
    if (a.parachuting) return 'parachute';
    if (a.demoProp && a.demoPropTimer > 0) return a.demoProp;
    if (a.sleepMode || a.state === 'sleep') return 'sleepPillow';
    if (a.alertTimer > 0) return 'alertSign';
    if (a.wandTimer > 0) return 'wand';
    if (sessionMode === 'rate-limit' || sessionMode === 'thinking') return 'mug';
    if (a.dashPhase) return 'jetpack';
    if (a.shadesTimer > 0 || carnivalTimer > 0) return 'shades';
    if (a.danceTimer > 0 || congaTimer > 0) return 'glowstick';
    return '';
  }

  function triggerParachute(id = 'coral-crab') {
    const a = getActor(id);
    wakeAll(false);
    a.riderOf = null;
    a.stackHoldTimer = 0;
    a.flyTimer = 0;
    a.dizzyTimer = 0;
    a.zoomiesTimer = 0;
    a.dashPhase = '';
    a.dashAlpha = 0;
    a.y = Math.max(a.h + 4, floorY - 82);
    a.vx = 0;
    a.vy = 16;
    a.grounded = false;
    a.parachuting = true;
    a.parachuteTimer = 5.5;
    a.parachuteAge = 0;
    a.state = 'idle';
    a.scaleX = 0.94;
    a.scaleY = 1.08;
    emitGlyph(a, '✦', '#E0F2FE', -16);
    return true;
  }

  function launchPaperPlane(id = 'whale-chan') {
    const a = getActor(id);
    const dir = a.facing >= 0 ? 1 : -1;
    if (paperPlanes.length >= 6) paperPlanes.shift();
    paperPlanes.push({
      x: a.x + dir * (a.w * 0.45),
      y: a.y - a.h * 0.65,
      vx: dir * (165 + rng() * 55),
      vy: -(28 + rng() * 18),
      life: 2.2,
      maxLife: 2.2,
      color: a.id.includes('whale') ? '#E0F2FE' : '#FDE8DF',
    });
    return true;
  }

  function setDemoProp(propName = '', duration = 4.2, targetId = 'all') {
    const p = String(propName || '').trim();
    if (!p || p === 'none') {
      for (const a of actors) {
        a.demoProp = '';
        a.demoPropTimer = 0;
      }
      return true;
    }
    if (p === 'paperPlane') {
      return launchPaperPlane(targetId === 'all' ? 'whale-chan' : targetId);
    }
    if (p === 'parachute') {
      return triggerParachute(targetId === 'all' ? 'coral-crab' : targetId);
    }
    if (!PROP_IDS.includes(p)) return false;
    wakeAll(false);
    const targets = targetId === 'all' ? actors : [getActor(targetId)];
    for (const a of targets) {
      a.demoProp = p;
      a.demoPropTimer = Math.max(0.5, Number(duration) || 4.2);
      if (p === 'jetpack') {
        startDash(a, 1.15);
      } else if (p === 'glowstick') {
        a.danceTimer = Math.max(a.danceTimer, 2.8);
        a.state = 'dance';
      } else if (p === 'sleepPillow') {
        a.sleepMode = true;
        a.state = 'sleep';
      }
    }
    return true;
  }

  function triggerBubbleRing(id = 'whale-chan') {
    const actor = getActor(id);
    wakeAll(false);
    actor.state = 'spout';
    actor.stateTimer = 1.0;
    actor.scaleX = 0.9;
    actor.scaleY = 1.12;
    for (let i = 0; i < 3; i += 1) {
      spawnParticle({
        x: actor.x + actor.facing * (actor.w * 0.35),
        y: actor.y - actor.h * 0.72 - i * 4,
        vx: actor.facing * (44 + i * 14),
        vy: -(16 + i * 10),
        gravity: -18,
        life: 1.15 + i * 0.25,
        size: 7 + i * 3,
        color: RAINBOW_COLORS[i % RAINBOW_COLORS.length],
        kind: 'ring',
      });
    }
    emitSpout(actor, 6);
  }

  function triggerConga() {
    wakeAll(false);
    congaTimer = 5.4;
    sessionMode = 'idle';
    const spacing = 54;
    const baseLeft = Math.max(46, railWidth * 0.16);
    actors.forEach((a, i) => {
      a.riderOf = null;
      a.flyTimer = 0;
      a.dizzyTimer = 0;
      a.zoomiesTimer = 0;
      a.x = clamp(baseLeft + i * spacing, a.w * 0.5 + 8, Math.max(a.w * 0.5 + 8, railWidth - a.w * 0.5 - 8));
      a.facing = 1;
      a.vx = 64;
      a.state = 'dance';
      a.danceTimer = 5.4;
      emitGlyph(a, i % 2 === 0 ? '♪' : '♫', RAINBOW_COLORS[i % RAINBOW_COLORS.length], -10);
    });
  }

  function triggerHighFive() {
    wakeAll(false);
    const midX = railWidth * 0.5;
    const whale = getActor('whale-chan');
    const crab = getActor('coral-crab');
    whale.riderOf = null;
    crab.riderOf = null;
    whale.flyTimer = 0;
    crab.flyTimer = 0;
    whale.x = Math.max(whale.w * 0.5 + 10, midX - 42);
    crab.x = Math.min(railWidth - crab.w * 0.5 - 10, midX + 42);
    whale.facing = 1;
    crab.facing = -1;
    whale.vx = 65;
    crab.vx = -65;
    whale.vy = -210;
    crab.vy = -210;
    whale.grounded = false;
    crab.grounded = false;
    whale.state = 'spout';
    crab.state = 'wave';
    whale.stateTimer = 1.0;
    crab.stateTimer = 1.0;
    spawnParticle({
      x: midX,
      y: floorY - 52,
      vx: 0,
      vy: -12,
      life: 0.9,
      size: 14,
      color: '#FDE047',
      kind: 'ring',
    });
    emitSparks({ x: midX, y: floorY - 40, h: 20 }, 12, '#FDE047');
  }

  function triggerSomersault(id = 'coral-crab') {
    const a = getActor(id);
    wakeAll(false);
    a.riderOf = null;
    a.vy = -280;
    a.grounded = false;
    a.rotDeg = 360;
    a.scaleX = 0.84;
    a.scaleY = 1.22;
    emitSparks(a, 10, '#38BDF8');
  }

  function notifySessionEvent(eventType = '') {
    const ev = String(eventType || '').trim().toLowerCase();
    if (!ev) return false;
    lastSessionEvent = ev;
    wakeAll(false);

    if (ev === 'session-start') {
      sessionMode = 'idle';
      sessionModeTimer = 0;
      actors.forEach((a, i) => {
        a.riderOf = null;
        a.dizzyTimer = 0;
        a.vy = -(165 + i * 18);
        a.grounded = false;
        a.state = i % 2 === 0 ? 'spout' : 'wave';
        a.stateTimer = 1.2;
        emitGlyph(a, '✦', '#38BDF8', -10);
      });
      emitSpout(getActor('whale-chan'), 10);
      showQuote(actors[0], '✦', 1.8);
      return true;
    }
    if (ev === 'thinking') {
      sessionMode = 'thinking';
      sessionModeTimer = 8;
      actors.forEach((a) => {
        a.vx *= 0.25;
        a.state = 'idle';
        a.stateTimer = 3.0;
        emitGlyph(a, '·', '#A78BFA', -10);
      });
      return true;
    }
    if (ev === 'streaming') {
      sessionMode = 'streaming';
      sessionModeTimer = 8;
      actors.forEach((a) => {
        a.state = a.id.includes('crab') ? 'walk' : 'spout';
        a.stateTimer = 2.4;
      });
      return true;
    }
    if (ev === 'tool-call') {
      sessionMode = 'tool-call';
      sessionModeTimer = 6;
      const crab = getActor('coral-crab');
      const miniCrab = getActor('mini-crab');
      crab.state = 'snip';
      crab.stateTimer = 1.8;
      miniCrab.state = 'run';
      miniCrab.vx = miniCrab.facing * 125;
      miniCrab.stateTimer = 1.6;
      emitSparks(crab, 10, '#F59E0B');
      emitSparks(getActor('whale-chan'), 8, '#38BDF8');
      return true;
    }
    if (ev === 'composer-send') {
      const whale = getActor('whale-chan');
      whale.vy = -195;
      whale.grounded = false;
      whale.scaleX = 0.86;
      whale.scaleY = 1.2;
      triggerBubbleRing('whale-chan');
      launchPaperPlane('whale-chan');
      emitGlyph(whale, '↑', '#67E8F9', -12);
      return true;
    }
    if (ev === 'session-end') {
      sessionMode = 'idle';
      sessionModeTimer = 0;
      rainbowTimer = Math.max(rainbowTimer, 3.2);
      actors.forEach((a, i) => {
        a.riderOf = null;
        a.vy = -(195 + (i % 2) * 35);
        a.grounded = false;
        a.state = 'dance';
        a.danceTimer = 3.2;
        if (i === 0) a.wandTimer = 2.6;
        emitGlyph(a, i % 2 === 0 ? '✦' : '♪', RAINBOW_COLORS[i % RAINBOW_COLORS.length], -10);
      });
      emitConfetti(22);
      return true;
    }
    if (ev === 'session-abort') {
      sessionMode = 'idle';
      sessionModeTimer = 0;
      congaTimer = 0;
      actors.forEach((a) => {
        a.flyTimer = 0;
        a.zoomiesTimer = 0;
        a.danceTimer = 0;
        a.alertTimer = 1.9;
        // Dramatic skid brake + surprise bounce
        a.vx = -(a.facing || 1) * 145;
        a.rotDeg = -a.facing * 18;
        a.scaleX = 1.22;
        a.scaleY = 0.82;
        a.state = 'idle';
        a.stateTimer = 1.4;
        emitPuff(a, 'rgba(248, 113, 113, 0.55)');
        spawnParticle({
          x: a.x + a.facing * (a.w * 0.45),
          y: a.y - a.h * 0.4,
          vx: a.facing * 80,
          vy: 0,
          life: 0.28,
          size: 7,
          color: '#F87171',
          kind: 'speedline',
        });
      });
      emitGlyph(actors[0], '!', '#F87171', -12);
      showQuote(actors[0], '!', 1.5);
      return true;
    }
    if (ev === 'session-error') {
      sessionMode = 'idle';
      sessionModeTimer = 0;
      actors.forEach((a) => {
        a.flyTimer = 0;
        a.dizzyTimer = 2.1;
        a.state = 'dizzy';
        a.vy = -150;
        a.grounded = false;
        emitSparks(a, 7, '#F87171');
      });
      emitGlyph(actors[0], '!', '#FB7185', -14);
      emitGlyph(actors[1], '?', '#FBBF24', -14);
      return true;
    }
    if (ev === 'session-new') {
      sessionMode = 'idle';
      sessionModeTimer = 0;
      actors.forEach((a, i) => {
        a.riderOf = null;
        a.dizzyTimer = 0;
        a.flyTimer = 0;
        a.state = 'wave';
        a.stateTimer = 1.5;
        if (i === 0) a.wandTimer = 2.4;
        a.vy = -(130 + i * 16);
        a.grounded = false;
        emitPuff(a, 'rgba(186, 230, 253, 0.6)');
      });
      emitGlyph(actors[0], '✦', '#7DD3FC', -10);
      return true;
    }
    if (ev === 'session-switch') {
      sessionMode = 'idle';
      actors.forEach((a, i) => {
        a.facing = i % 2 === 0 ? 1 : -1;
        a.vx = a.facing * 92;
        a.vy = -110;
        a.grounded = false;
        a.state = 'walk';
        a.stateTimer = 1.0;
      });
      emitPuff(actors[0], 'rgba(167, 139, 250, 0.5)');
      return true;
    }
    if (ev === 'long-reply') {
      triggerConga();
      actors.forEach((a) => { a.shadesTimer = 4.2; });
      emitConfetti(26);
      return true;
    }
    if (ev === 'rate-limit') {
      sessionMode = 'rate-limit';
      sessionModeTimer = 6;
      actors.forEach((a) => {
        a.vx = 0;
        a.state = 'idle';
        a.stateTimer = 3.0;
        emitGlyph(a, '…', '#FBBF24', -10);
      });
      return true;
    }
    return false;
  }

  function onTypingActivity(nowMs = elapsed * 1000) {
    if (nowMs - lastTypingReactAt < TYPING_REACT_COOLDOWN_MS) return;
    lastTypingReactAt = nowMs;
    if (actors.some((a) => a.sleepMode)) wakeAll(false);
    // Gently nudge grounded non-stacked pets away from the central cursor zone
    if (railWidth >= 340) {
      for (const a of actors) {
        if (!a.grounded || a.dragging || a.riderOf || a.dashPhase || a.flyTimer > 0) continue;
        if (a.x > railWidth * 0.36 && a.x < railWidth * 0.64) {
          const dir = a.x < railWidth * 0.5 ? -1 : 1;
          a.facing = dir;
          a.vx = dir * 56;
          a.state = 'walk';
          a.stateTimer = 0.65;
        }
      }
    }
    const listener = actors[Math.floor(rng() * actors.length) % actors.length];
    if (listener && listener.grounded && !listener.dragging && !listener.riderOf && listener.flyTimer <= 0) {
      listener.vy = -85;
      listener.grounded = false;
      listener.scaleX = 0.92;
      listener.scaleY = 1.09;
      emitGlyph(listener, '·', '#93C5FD', -8);
      if (rng() < 0.22) {
        showQuote(listener, pickRandom(COMPANION_QUOTES.typing, rng), 1.8);
      }
    }
  }

  function onKeyInput(rawKey) {
    const k = String(rawKey || '').toLowerCase();
    if (!k) return false;
    if (k === KONAMI_SEQUENCE[konamiProgress]) {
      konamiProgress += 1;
      if (konamiProgress >= KONAMI_SEQUENCE.length) {
        konamiProgress = 0;
        triggerCarnival();
        return true;
      }
    } else {
      konamiProgress = k === KONAMI_SEQUENCE[0] ? 1 : 0;
    }
    return false;
  }

  function setFacing(actor, dir, force = false) {
    const sign = dir >= 0 ? 1 : -1;
    if (actor.facing === sign) return;
    if (!force && actor.facingCooldown > 0) return;
    actor.facing = sign;
    actor.facingCooldown = 0.28;
  }

  function getDirectRider(hostId, excludeId = null) {
    return actors.find((x) => x.id !== excludeId && x.riderOf === hostId) ?? null;
  }

  function wouldCreateCycle(riderId, hostId) {
    let cur = actorMap.get(hostId);
    const seen = new Set([riderId]);
    let guard = 0;
    while (cur && guard < MAX_STACK_HEIGHT + 2) {
      if (seen.has(cur.id)) return true;
      seen.add(cur.id);
      cur = cur.riderOf ? actorMap.get(cur.riderOf) : null;
      guard += 1;
    }
    return false;
  }

  function findTowerTop(baseActor, excludeId = null) {
    let cur = baseActor;
    let depth = 1;
    while (depth < MAX_STACK_HEIGHT) {
      const next = getDirectRider(cur.id, excludeId);
      if (!next) return { top: cur, depth };
      cur = next;
      depth += 1;
    }
    return { top: cur, depth };
  }

  function enforceSingleRiderTower() {
    const claimedHosts = new Set();
    for (const a of actors) {
      if (!a.riderOf) continue;
      if (a.riderOf === a.id || !actorMap.has(a.riderOf) || wouldCreateCycle(a.id, a.riderOf)) {
        a.riderOf = null;
        a.stackHoldTimer = 0;
        continue;
      }
      if (claimedHosts.has(a.riderOf)) {
        // Never allow 1-2-2 or 1-2-3-3: bump duplicate rider to the unoccupied top of its chain!
        const { top, depth } = findTowerTop(actorMap.get(a.riderOf), a.id);
        if (top && top.id !== a.id && depth < MAX_STACK_HEIGHT && !wouldCreateCycle(a.id, top.id) && !claimedHosts.has(top.id)) {
          a.riderOf = top.id;
          claimedHosts.add(top.id);
        } else {
          a.riderOf = null;
          a.stackHoldTimer = 0;
          a.vy = -120;
          a.vx = (rng() < 0.5 ? -1 : 1) * 56;
          a.grounded = false;
        }
      } else {
        claimedHosts.add(a.riderOf);
      }
    }
  }

  function setPointer(x, y) {
    pointerX = Number.isFinite(x) ? x : null;
    pointerY = Number.isFinite(y) ? y : null;
    if (pointerX === null || pointerY === null) return;
    // Quiet subtle glance ONLY when idle & stationary (stops head-whipping fights with walking!)
    for (const a of actors) {
      if (a.dragging || a.sleepMode || a.flyTimer > 0 || a.zoomiesTimer > 0 || a.dizzyTimer > 0) continue;
      if (a.state !== 'idle' || Math.abs(a.vx) > 4 || !a.grounded) continue;
      const dist = Math.hypot(pointerX - a.x, pointerY - (a.y - a.h * 0.5 * actorScale));
      if (dist < 72 * actorScale && Math.abs(pointerX - a.x) > 12) {
        setFacing(a, pointerX >= a.x ? 1 : -1, false);
      }
    }
  }

  function beginDrag(id, px, py) {
    const a = getActor(id);
    wakeAll(false);
    activeSkit = null;
    a.dragging = true;
    a.riderOf = null;
    a.mountIntent = null;
    a.grounded = false;
    a.flyTimer = 0;
    a.zoomiesTimer = 0;
    a.dizzyTimer = 0;
    a.parachuting = false;
    a.parachuteTimer = 0;
    a.state = 'drag';
    a.dragOffsetX = a.x - px;
    a.dragOffsetY = a.y - py;
    a.vx = 0;
    a.vy = 0;
    a.scaleX = 0.9;
    a.scaleY = 1.14;
  }

  function moveDrag(id, px, py, dt = FIXED_DT) {
    const a = getActor(id);
    if (!a.dragging) return;
    const halfVisW = a.w * 0.5 * actorScale;
    const minX = halfVisW + 4;
    const maxX = Math.max(minX, railWidth - halfVisW - 4);
    const nextX = clamp(px + a.dragOffsetX, minX, maxX);
    const nextY = clamp(py + a.dragOffsetY, Math.min(floorY, a.h * actorScale), floorY);
    const safeDt = Math.max(0.008, dt);
    a.vx = clamp((nextX - a.x) / safeDt, -540, 540);
    a.vy = clamp((nextY - a.y) / safeDt, -540, 540);
    a.x = nextX;
    a.y = nextY;
    if (Math.abs(a.vx) > 20) a.facing = a.vx > 0 ? 1 : -1;
  }

  function endDrag(id) {
    const a = getActor(id);
    if (!a.dragging) return;
    a.dragging = false;
    const speed = Math.hypot(a.vx, a.vy);
    if (speed > HARD_FLING_SPEED) {
      a.dizzyTimer = 2.0;
      a.state = 'dizzy';
      showQuote(a, pickRandom(COMPANION_QUOTES.dizzy, rng), 2.0);
      emitSparks(a, 8, '#C084FC');
    } else {
      a.state = 'idle';
      a.stateTimer = 1.2;
    }
    // Check if dropped onto another pet to piggyback / stack: ALWAYS walk to unoccupied tower top (strict 1->2->3->4 chain!)
    const snapDx = Math.max(30, 26 * actorScale);
    const snapDy = Math.max(36, 30 * actorScale);
    const hit = actors.find(
      (b) => b.id !== a.id && !b.dragging && Math.abs(b.x - a.x) < snapDx && Math.abs(b.y - b.h * actorScale - a.y) < snapDy,
    );
    const slotInfo = hit ? findTowerTop(hit, a.id) : null;
    const target = slotInfo && slotInfo.top && slotInfo.top.id !== a.id && slotInfo.depth < MAX_STACK_HEIGHT && !wouldCreateCycle(a.id, slotInfo.top.id)
      ? slotInfo.top
      : null;
    if (target) {
      a.parachuting = false;
      a.parachuteTimer = 0;
      a.parachuteAge = 0;
      a.riderOf = target.id;
      a.stackHoldTimer = STACK_HOLD_DURATION_S;
      a.stateTimer = STACK_HOLD_DURATION_S;
      a.x = target.x;
      a.y = target.y - Math.max(18, target.h - STACK_OVERLAP_PX) * actorScale;
      a.vy = 0;
      a.vx = 0;
      a.grounded = true;
      emitGlyph(a, '♡', '#F472B6');
      evaluateStacks();
      // Fun easter egg: if a BIG pet rides a SMALL pet that's already flying -> sky launch!
      if (a.role === 'main' && target.role === 'mini' && target.flyTimer > 0) {
        triggerSkyLaunch(target, a);
      }
    } else if (speed <= HARD_FLING_SPEED && a.y < floorY - PARACHUTE_DROP_CLEARANCE) {
      // Gentle high drop deploys billowing seasonal cloth chute!
      a.parachuting = true;
      a.parachuteTimer = 5.0;
      a.parachuteAge = 0;
      a.vy = Math.min(a.vy, 20);
      a.vx *= 0.25;
      emitGlyph(a, '✦', '#E0F2FE', -16);
    }
  }

  function evaluateStacks() {
    let tallest = 1;
    for (const a of actors) {
      let depth = 1;
      let cur = a;
      const seen = new Set([cur.id]);
      while (cur.riderOf && depth < MAX_STACK_HEIGHT) {
        const host = actorMap.get(cur.riderOf);
        if (!host || seen.has(host.id)) break;
        seen.add(host.id);
        depth += 1;
        cur = host;
      }
      if (depth > tallest) tallest = depth;
    }
    maxStackHeight = tallest;
    if (tallest >= 4 && rainbowTimer <= 0.2) {
      triggerRainbow();
    } else if (tallest === 3) {
      showQuote(actors[0], COMPANION_QUOTES.stack3, 2.2);
    } else if (tallest === 2) {
      showQuote(actors[0], COMPANION_QUOTES.stack2, 2.0);
    }
  }

  function chooseNextIdleBehavior(a) {
    if (a.sleepMode) {
      a.state = 'sleep';
      a.stateTimer = 9999;
      return;
    }
    if (idleTime > SLEEP_IDLE_S) {
      a.sleepMode = true;
      a.state = 'sleep';
      a.vx = 0;
      a.stateTimer = 9999;
      return;
    }
    const r = rng();
    if (a.role === 'mini' && a.parent && r < 0.2) {
      const parent = actorMap.get(a.parent);
      if (parent && startMountApproach(a, parent, 22.0 + rng() * 14.0)) {
        a.stateTimer = 3.0;
        return;
      }
    }
    if (r < 0.36) {
      a.state = 'walk';
      a.facing = rng() < 0.5 ? -1 : 1;
      a.vx = a.facing * (a.id.includes('crab') ? 44 : 34);
      a.stateTimer = 2.0 + rng() * 3.0;
    } else if (r < 0.48) {
      // Expressive anthropomorphic emotions surface naturally!
      triggerEmotion(EMOTION_IDS[Math.floor(rng() * EMOTION_IDS.length)], a.id);
      return;
    } else if (r < 0.58) {
      a.state = 'idle';
      a.vx = 0;
      a.stateTimer = 1.6 + rng() * 2.6;
    } else if (r < 0.72) {
      // spontaneous joyful hop
      a.vy = -(145 + rng() * 45);
      a.grounded = false;
      a.scaleX = 0.86;
      a.scaleY = 1.18;
      a.state = a.id.includes('whale') ? 'spout' : 'snip';
      a.stateTimer = 0.9;
      if (a.id.includes('whale')) emitSpout(a, 6);
      else emitSparks(a, 4);
    } else if (r < 0.84) {
      // short playful dash/run!
      a.state = 'run';
      a.facing = rng() < 0.5 ? -1 : 1;
      a.vx = a.facing * (a.id.includes('crab') ? 132 : 112);
      a.stateTimer = 1.1 + rng() * 0.9;
    } else if (r < 0.94 && !reducedMotion) {
      // Fun easter egg: if a BIG pet sits on top of this SMALL pet when it lifts off, BOTH shoot skyward and parachute back in 3-5s!
      const bigRider = a.role === 'mini' ? actors.find((x) => x.riderOf === a.id && x.role === 'main') : null;
      if (bigRider) {
        triggerSkyLaunch(a, bigRider);
        return;
      }
      // spontaneous prism hover flight!
      a.state = 'fly';
      a.flyTimer = 2.4 + rng() * 1.4;
      a.flyBaseY = Math.max(a.h * actorScale + 14, floorY - (36 + rng() * 34));
      a.flyPhase = rng() * Math.PI * 2;
      a.vx = (rng() < 0.5 ? -1 : 1) * 48;
      a.grounded = false;
    } else {
      a.state = 'idle';
      a.vx = 0;
      a.stateTimer = 2.0 + rng() * 2.0;
    }
  }

  function stepFixed(dt) {
    elapsed += dt;
    idleTime += dt;
    if (rainbowTimer > 0) rainbowTimer = Math.max(0, rainbowTimer - dt);
    if (congaTimer > 0) congaTimer = Math.max(0, congaTimer - dt);
    if (carnivalTimer > 0) {
      carnivalTimer = Math.max(0, carnivalTimer - dt);
      if (rng() < 0.14) emitConfetti(1);
    }

    // Gentle automatic idle choreography (tricks + funny pet-to-pet skits!)
    if (avoidWaveCooldown > 0) avoidWaveCooldown = Math.max(0, avoidWaveCooldown - dt);
    if (!reducedMotion && !stackSequence && !activeSkit && sessionMode === 'idle' && actors.every((a) => !a.sleepMode && !a.dragging && !a.riderOf && !a.mountIntent && !a.skyLaunched)) {
      autoChoreoTimer -= dt;
      if (autoChoreoTimer <= 0) {
        autoChoreoTimer = 15 + rng() * 8;
        const pick = rng();
        if (pick < 0.14) triggerSkit('tail-pinch');
        else if (pick < 0.28) triggerSkit('bump-boop');
        else if (pick < 0.40) triggerSkit('mini-chase');
        else if (pick < 0.52) triggerSkit('toss-catch');
        else if (pick < 0.64) triggerSkit('gossip-huddle');
        else if (pick < 0.74) triggerHighFive();
        else if (pick < 0.84) triggerBubbleRing('whale-chan');
        else if (pick < 0.92) triggerSomersault('coral-crab');
        else launchPaperPlane('whale-chan');
      }
    }
    stepActiveSkit(dt);

    // Step choreographed sequential stack tower hops
    if (stackSequence) {
      stackSequence.elapsed += dt;
      let pending = false;
      for (const h of stackSequence.hops) {
        if (h.done) continue;
        pending = true;
        if (stackSequence.elapsed < h.startAt) continue;
        const a = actorMap.get(h.actorId);
        const host = actorMap.get(h.hostId);
        if (!a || !host || a.dragging || host.dragging) {
          h.done = true;
          continue;
        }
        const t = clamp((stackSequence.elapsed - h.startAt) / h.dur, 0, 1);
        const ease = 1 - Math.pow(1 - t, 2);
        a.x = h.sx + (host.x - h.sx) * ease;
        const arcLift = Math.sin(t * Math.PI) * 58;
        const destY = host.y - Math.max(18, host.h - STACK_OVERLAP_PX) * actorScale;
        a.y = h.sy + (destY - h.sy) * ease - arcLift;
        a.grounded = false;
        a.facing = h.sx <= host.x ? 1 : -1;
        if (t >= 1) {
          h.done = true;
          a.x = host.x;
          a.y = destY;
          a.vx = 0;
          a.vy = 0;
          a.grounded = true;
          a.riderOf = host.id;
          a.stackHoldTimer = STACK_HOLD_DURATION_S;
          a.stateTimer = STACK_HOLD_DURATION_S;
          a.state = 'dance';
          a.danceTimer = RAINBOW_DURATION;
          a.scaleX = 1.18;
          a.scaleY = 0.84;
          emitSparks(a, 6, '#FDE047');
        }
      }
      if (!pending) {
        stackSequence = null;
      }
    }
    enforceSingleRiderTower();
    if (sessionModeTimer > 0) {
      sessionModeTimer = Math.max(0, sessionModeTimer - dt);
      if (sessionModeTimer <= 0) sessionMode = 'idle';
      else if (sessionMode === 'thinking' && rng() < 0.04) {
        const who = actors[Math.floor(rng() * 2)];
        emitGlyph(who, rng() < 0.5 ? '·' : '°', '#C4B5FD', -10);
      } else if (sessionMode === 'streaming' && rng() < 0.08) {
        const px = 40 + rng() * Math.max(80, railWidth - 80);
        spawnParticle({
          x: px,
          y: floorY - 3,
          vx: 0,
          vy: -14,
          life: 0.45,
          size: 16 + rng() * 14,
          color: rng() < 0.5 ? '#4D6BFE' : '#A78BFA',
          kind: 'pulsebar',
        });
      } else if (sessionMode === 'tool-call' && rng() < 0.07) {
        emitSparks(getActor('coral-crab'), 2, '#F59E0B');
      } else if (sessionMode === 'rate-limit' && rng() < 0.03) {
        emitGlyph(actors[0], '…', '#FBBF24', -10);
      }
    }

    for (const a of actors) {
      a.animPhase += dt * (a.state === 'run' || a.state === 'dance' ? 12 : a.state === 'walk' ? 7 : 3.2);
      if (a.facingCooldown > 0) a.facingCooldown = Math.max(0, a.facingCooldown - dt);
      if (a.particleCooldown > 0) a.particleCooldown -= dt;
      if (a.footPuffCooldown > 0) a.footPuffCooldown -= dt;
      if (a.demoPropTimer > 0) {
        a.demoPropTimer = Math.max(0, a.demoPropTimer - dt);
        if (a.demoPropTimer <= 0) a.demoProp = '';
      }
      if (a.wandTimer > 0) a.wandTimer = Math.max(0, a.wandTimer - dt);
      if (a.alertTimer > 0) a.alertTimer = Math.max(0, a.alertTimer - dt);
      if (a.shadesTimer > 0) a.shadesTimer = Math.max(0, a.shadesTimer - dt);
      if (a.emotionTimer > 0) {
        a.emotionTimer = Math.max(0, a.emotionTimer - dt);
        if (a.emotionTimer <= 0) a.emotion = '';
      }
      if (a.quoteTimer > 0) {
        a.quoteTimer = Math.max(0, a.quoteTimer - dt);
        if (a.quoteTimer <= 0) a.quote = '';
      }
      if (a.rotDeg !== 0) {
        a.rotDeg *= Math.pow(0.08, dt);
        if (Math.abs(a.rotDeg) < 0.8) a.rotDeg = 0;
      }
      // Relax squash & stretch smoothly back to 1,1
      a.scaleX += (1 - a.scaleX) * Math.min(1, dt * 11);
      a.scaleY += (1 - a.scaleY) * Math.min(1, dt * 11);

      // Blink timer
      a.blinkTimer -= dt;
      if (a.blinkTimer <= 0) {
        a.blinking = !a.blinking;
        a.blinkTimer = a.blinking ? 0.14 : 2.4 + rng() * 3.8;
      }

      if (a.dragging) continue;

      // Sky-launch easter egg ("big on small" flies upward, returns wearing parachute in 3-5s!)
      if (a.skyLaunched) {
        a.skyLaunchTimer = Math.max(0, a.skyLaunchTimer - dt);
        if (a.y > -120) {
          a.y += a.vy * dt;
          a.x += a.vx * dt;
          a.vy = Math.min(-420, a.vy);
        }
        if (a.skyLaunchTimer <= 0) {
          a.skyLaunched = false;
          a.x = a.skyReturnX;
          a.y = Math.max(a.h * 0.5, 22);
          a.vx = 0;
          a.vy = 18;
          a.grounded = false;
          a.parachuting = true;
          a.parachuteTimer = 5.5;
          a.parachuteAge = 0;
          a.state = 'idle';
          emitGlyph(a, '✦', '#E0F2FE', -10);
        }
        continue;
      }

      if (stackSequence && stackSequence.hops.some((h) => h.actorId === a.id && !h.done && stackSequence.elapsed >= h.startAt)) {
        continue;
      }

      // Two-phase non-teleport mount intent: scurry toward host -> parabolic leap onto head!
      if (a.mountIntent) {
        const mi = a.mountIntent;
        const host = actorMap.get(mi.hostId);
        mi.elapsed += dt;
        if (
          !host ||
          host.dragging ||
          host.flyTimer > 0 ||
          host.skyLaunched ||
          getDirectRider(host.id, a.id) ||
          wouldCreateCycle(a.id, host.id) ||
          mi.elapsed > 3.6
        ) {
          a.mountIntent = null;
          a.vx = 0;
          a.state = 'idle';
        } else if (mi.phase === 'approach') {
          const dx = host.x - a.x;
          const dist = Math.abs(dx);
          const leapRange = Math.max(38, 32 * actorScale);
          if (dist <= leapRange) {
            mi.phase = 'leap';
            mi.startX = a.x;
            mi.startY = a.y;
            mi.t = 0;
            a.vx = 0;
            a.scaleX = 1.18;
            a.scaleY = 0.80;
            emitPuff(a, 'rgba(226, 232, 240, 0.72)');
          } else {
            const dir = dx >= 0 ? 1 : -1;
            setFacing(a, dir, false);
            a.vx = dir * 210;
            a.x += a.vx * dt;
            a.y = floorY;
            a.grounded = true;
            a.state = 'run';
            if (a.footPuffCooldown <= 0) {
              a.footPuffCooldown = 0.12;
              emitPuff(a, 'rgba(226, 232, 240, 0.55)');
            }
          }
          continue;
        } else if (mi.phase === 'leap') {
          mi.t = Math.min(1, mi.t + dt / Math.max(0.16, mi.dur));
          const ease = 1 - Math.pow(1 - mi.t, 2);
          const destY = host.y - Math.max(18, host.h - STACK_OVERLAP_PX) * actorScale;
          a.x = mi.startX + (host.x - mi.startX) * ease;
          a.y = mi.startY + (destY - mi.startY) * ease - Math.sin(mi.t * Math.PI) * (52 * actorScale);
          a.grounded = false;
          setFacing(a, host.x >= mi.startX ? 1 : -1, false);
          if (mi.t >= 1) {
            a.x = host.x;
            a.y = destY;
            a.vx = 0;
            a.vy = 0;
            a.grounded = true;
            a.riderOf = host.id;
            a.stackHoldTimer = mi.holdDuration;
            a.state = 'idle';
            a.stateTimer = mi.holdDuration;
            a.scaleX = 1.18;
            a.scaleY = 0.84;
            a.mountIntent = null;
            emitGlyph(a, '♡', '#F9A8D4', -6);
            evaluateStacks();
          }
          continue;
        }
      }

      if (a.dizzyTimer > 0) {
        a.dizzyTimer = Math.max(0, a.dizzyTimer - dt);
        if (a.particleCooldown <= 0) {
          a.particleCooldown = 0.28;
          emitGlyph(a, '★', '#FDE68A', -6);
        }
        if (a.dizzyTimer <= 0) {
          a.state = 'idle';
          a.stateTimer = 1.2;
        }
      }

      if (a.danceTimer > 0) {
        a.danceTimer = Math.max(0, a.danceTimer - dt);
        if (a.grounded && rng() < 0.035) {
          a.vy = -125;
          a.grounded = false;
          emitGlyph(a, rng() < 0.5 ? '♪' : '♫', RAINBOW_COLORS[Math.floor(rng() * RAINBOW_COLORS.length)], -8);
        }
        if (a.danceTimer <= 0 && a.state === 'dance') {
          a.state = 'idle';
          a.stateTimer = 1.5;
        }
      }

      // 3-stage smooth dash: charge (crouch) -> burst (accelerate + plume) -> brake (skid fade)
      if (a.dashPhase) {
        a.dashTimer = Math.max(0, a.dashTimer - dt);
        a.zoomiesTimer = Math.max(0, a.zoomiesTimer - dt);
        if (a.dashPhase === 'charge') {
          a.vx = 0;
          a.dashAlpha = Math.min(1, a.dashAlpha + dt * 3.8);
          a.scaleX = 1.16 + Math.sin(elapsed * 42) * 0.04;
          a.scaleY = 0.80 - Math.sin(elapsed * 42) * 0.03;
          if (a.particleCooldown <= 0) {
            a.particleCooldown = 0.07;
            emitSparks(a, 2, '#FDE047');
          }
          if (a.dashTimer <= 0) {
            a.dashPhase = 'burst';
            a.dashTimer = a.dashBurstDur || DASH_BURST_S;
            a.vy = -110;
            a.grounded = false;
            a.facing = a.dashDir;
            a.scaleX = 1.24;
            a.scaleY = 0.8;
          }
        } else if (a.dashPhase === 'burst') {
          a.dashAlpha = Math.min(1, a.dashAlpha + dt * 5);
          const targetVx = a.dashDir * 235;
          a.vx += (targetVx - a.vx) * Math.min(1, dt * 8.5);
          a.facing = a.dashDir;
          if (a.particleCooldown <= 0) {
            a.particleCooldown = 0.08;
            emitPuff(a, 'rgba(125, 211, 252, 0.55)');
            spawnParticle({
              x: a.x - a.facing * (a.w * 0.6),
              y: a.y - a.h * (0.25 + rng() * 0.5),
              vx: -a.facing * 95,
              vy: 0,
              life: 0.24,
              size: 7,
              color: 'rgba(125, 211, 252, 0.7)',
              kind: 'speedline',
            });
          }
          if (a.dashTimer <= 0) {
            a.dashPhase = 'brake';
            a.dashTimer = DASH_BRAKE_S;
            a.rotDeg = -a.dashDir * 14;
          }
        } else if (a.dashPhase === 'brake') {
          a.vx *= Math.pow(0.03, dt);
          a.dashAlpha = Math.max(0, a.dashTimer / DASH_BRAKE_S);
          if (a.particleCooldown <= 0) {
            a.particleCooldown = 0.09;
            emitPuff(a, 'rgba(241, 245, 249, 0.65)');
          }
          if (a.dashTimer <= 0) {
            a.dashPhase = '';
            a.dashAlpha = 0;
            a.zoomiesTimer = 0;
            a.vx = 0;
            a.state = 'idle';
            a.stateTimer = 1.4;
          }
        }
      } else if (a.zoomiesTimer > 0) {
        a.zoomiesTimer = Math.max(0, a.zoomiesTimer - dt);
        if (a.zoomiesTimer <= 0 && a.state === 'run') {
          a.vx *= 0.2;
          a.state = 'idle';
          a.stateTimer = 1.5;
        }
      }

      // Rock-solid piggyback / stack tower riding (holds STACK_HOLD_DURATION_S = 35s!)
      if (a.riderOf) {
        const host = actorMap.get(a.riderOf);
        if (!host || host.dragging || host.flyTimer > 0 || host.skyLaunched) {
          if (host && !host.dragging && host.flyTimer > 0 && a.role === 'main' && host.role === 'mini') {
            triggerSkyLaunch(host, a);
            continue;
          }
          a.riderOf = null;
          a.stackHoldTimer = 0;
        } else {
          a.x = host.x + Math.sin(elapsed * 2.2 + a.animPhase * 0.2) * 0.8;
          a.y = host.y - Math.max(18, host.h - STACK_OVERLAP_PX) * actorScale;
          a.facing = host.facing;
          a.grounded = true;
          a.vx = 0;
          a.vy = 0;
          a.stackHoldTimer = Math.max(0, (a.stackHoldTimer || 0) - dt);
          if (a.stackHoldTimer <= 0) {
            a.riderOf = null;
            a.vy = -140;
            a.vx = (rng() < 0.5 ? -1 : 1) * 48;
            a.grounded = false;
          }
          continue;
        }
      }

      // Sleep particles
      if (a.sleepMode) {
        a.vx = 0;
        a.state = 'sleep';
        if (a.particleCooldown <= 0) {
          a.particleCooldown = 1.45;
          emitGlyph(a, rng() < 0.5 ? 'Z' : 'z', '#A5B4FC', -4);
        }
      }

      // Parachute glide descent mode: natural side-to-side leaf drift & gentle tilt
      if (a.parachuting) {
        a.parachuteAge = (a.parachuteAge || 0) + dt;
        a.parachuteTimer = Math.max(0, a.parachuteTimer - dt);
        a.vy = Math.min(a.vy + 68 * dt, PARACHUTE_MAX_FALL_SPEED);
        const swayForce = Math.sin(elapsed * 2.1 + a.flyPhase) * (a.id.includes('crab') ? 82 : 52);
        a.vx += swayForce * dt;
        a.vx *= Math.pow(0.32, dt);
        a.rotDeg = clamp(a.vx * 0.22, -16, 16);
        a.grounded = false;
        if (a.id.includes('crab')) a.state = 'snip';
        if (a.parachuteTimer <= 0) {
          a.parachuting = false;
          a.rotDeg = 0;
        }
      } else if (a.flyTimer > 0) {
        // Anti-gravity flying mode
        a.flyTimer = Math.max(0, a.flyTimer - dt);
        a.flyPhase += dt * 3.1;
        a.state = 'fly';
        const targetY = a.flyBaseY + Math.sin(a.flyPhase) * 14;
        a.vy = (targetY - a.y) * 5.2;
        if (Math.abs(a.vx) < 28) a.vx = (a.facing || 1) * 52;
        a.grounded = false;
        if (a.particleCooldown <= 0) {
          a.particleCooldown = 0.14;
          spawnParticle({
            x: a.x,
            y: a.y - a.h * 0.4,
            vx: -a.vx * 0.2,
            vy: 14,
            life: 0.55,
            size: 3.2,
            color: RAINBOW_COLORS[Math.floor(rng() * RAINBOW_COLORS.length)],
            kind: a.id.includes('whale') ? 'bubble' : 'spark',
          });
        }
        if (a.flyTimer <= 0) {
          a.state = 'idle';
          a.stateTimer = 1.2;
        }
      } else {
        // Normal state timer
        a.stateTimer -= dt;
        if (a.stateTimer <= 0 && a.grounded && a.dizzyTimer <= 0 && a.danceTimer <= 0 && a.zoomiesTimer <= 0) {
          chooseNextIdleBehavior(a);
        }
        // Gravity
        a.vy += GRAVITY * dt;
      }

      // Integrate position
      a.x += a.vx * dt;
      a.y += a.vy * dt;

      if (Math.abs(a.vx) > 16) {
        setFacing(a, a.vx > 0 ? 1 : -1, false);
      }

      // Walking puffs + seasonal snow/petal foot kicks
      if (a.grounded && (a.state === 'walk' || a.state === 'run')) {
        if (a.particleCooldown <= 0) {
          a.particleCooldown = a.state === 'run' ? 0.16 : 0.48;
          emitPuff(a);
        }
        if (onFootStep && a.footPuffCooldown <= 0) {
          a.footPuffCooldown = a.state === 'run' ? 0.12 : 0.28;
          onFootStep(a.x, a.y, a.facing || 1);
        }
      }

      // Wall bounce (on hero new-session page, keep pets right of the workspace/mode bar)
      const leftSafe = heroRightOnly && railWidth >= 420 ? railWidth * 0.52 : 0;
      const halfVisW = a.w * 0.5 * actorScale;
      const minX = Math.min(Math.max(halfVisW + 8, leftSafe + halfVisW), Math.max(8, railWidth - halfVisW - RAIL_RIGHT_PAD));
      const maxX = Math.max(minX, railWidth - halfVisW - RAIL_RIGHT_PAD);
      if (a.x < minX) {
        a.x = minX;
        if (a.dashPhase === 'burst') a.dashDir = 1;
        a.vx = Math.abs(a.vx) * (a.state === 'run' || a.flyTimer > 0 ? 1 : 0.85);
        setFacing(a, 1, false);
      } else if (a.x > maxX) {
        a.x = maxX;
        if (a.dashPhase === 'burst') a.dashDir = -1;
        a.vx = -Math.abs(a.vx) * (a.state === 'run' || a.flyTimer > 0 ? 1 : 0.85);
        setFacing(a, -1, false);
      }

      // Steer grounded pets gently around floating foreign pets (e.g. dsh-pet chibi) and wave,
      // clamped strictly inside [minX, maxX] so pets never get jammed off-stage or into walls!
      if (avoidZones.length > 0 && a.grounded && !a.riderOf && !a.mountIntent && !activeSkit) {
        for (const z of avoidZones) {
          const pad = halfVisW + 6;
          if (a.x > z.x0 - pad && a.x < z.x1 + pad) {
            const leftCandidate = z.x0 - pad;
            const rightCandidate = z.x1 + pad;
            const leftFits = leftCandidate >= minX;
            const rightFits = rightCandidate <= maxX;
            let pushDir;
            let nextX;
            if (leftFits && rightFits) {
              pushDir = Math.abs(a.x - leftCandidate) <= Math.abs(rightCandidate - a.x) ? -1 : 1;
              nextX = pushDir < 0 ? leftCandidate : rightCandidate;
            } else if (leftFits) {
              pushDir = -1;
              nextX = leftCandidate;
            } else if (rightFits) {
              pushDir = 1;
              nextX = rightCandidate;
            } else {
              // Zone spans the whole rail: gently bounce velocity without snapping off-stage
              pushDir = a.x <= (minX + maxX) * 0.5 ? -1 : 1;
              nextX = clamp(a.x, minX, maxX);
            }
            a.x = clamp(nextX, minX, maxX);
            a.vx = pushDir * Math.max(24, Math.abs(a.vx) * 0.85);
            setFacing(a, -pushDir, false);
            if (avoidWaveCooldown <= 0) {
              avoidWaveCooldown = 5.0;
              a.state = 'wave';
              a.stateTimer = 1.1;
              a.vx = 0;
              emitGlyph(a, '♡', '#F9A8D4', -8);
            }
          }
        }
      }

      // Ceiling clamp
      if (a.y < a.h + 2) {
        a.y = a.h + 2;
        if (a.vy < 0) a.vy *= -0.4;
      }

      // Floor collision
      if (a.y >= floorY) {
        const impactVy = a.vy;
        a.y = floorY;
        if (a.parachuting) {
          a.parachuting = false;
          a.parachuteTimer = 0;
          a.parachuteAge = 0;
          a.rotDeg = 0;
          a.vy = 0;
          a.vx *= 0.25;
          a.scaleX = 1.14;
          a.scaleY = 0.88;
          a.grounded = true;
          a.state = 'idle';
          emitPuff(a, 'rgba(224, 242, 254, 0.72)');
        } else if (impactVy > 130 && a.flyTimer <= 0) {
          a.vy = -impactVy * RESTITUTION;
          a.grounded = false;
          a.scaleX = 1.2;
          a.scaleY = 0.82;
          if (impactVy > 360) {
            a.dizzyTimer = Math.max(a.dizzyTimer, 1.5);
            a.state = 'dizzy';
            emitSparks(a, 6, '#C084FC');
          }
        } else {
          a.vy = 0;
          if (!a.grounded) {
            a.scaleX = 1.14;
            a.scaleY = 0.88;
          }
          a.grounded = true;
          if (a.state === 'walk' || a.state === 'run' || a.state === 'dance' || a.state === 'sleep') {
            // keep moving or resting
          } else {
            a.vx *= 0.72;
          }
        }
      }
    }

    // Soft horizontal separation between grounded non-stacked peers
    for (let i = 0; i < actors.length; i += 1) {
      const a = actors[i];
      if (a.dragging || a.riderOf || a.mountIntent || a.flyTimer > 0) continue;
      for (let j = i + 1; j < actors.length; j += 1) {
        const b = actors[j];
        if (b.dragging || b.riderOf || b.mountIntent || b.flyTimer > 0) continue;
        if (Math.abs(a.y - b.y) > 18) continue;
        const dx = b.x - a.x;
        const absDx = Math.abs(dx);
        if (absDx > 0 && absDx < REPULSION_DIST_PX * actorScale) {
          const push = (REPULSION_DIST_PX * actorScale - absDx) * dt * 2.1;
          const sign = dx >= 0 ? 1 : -1;
          const halfA = a.w * 0.5 * actorScale;
          const halfB = b.w * 0.5 * actorScale;
          a.x = clamp(a.x - sign * push, halfA + 8, Math.max(halfA + 8, railWidth - halfA - RAIL_RIGHT_PAD));
          b.x = clamp(b.x + sign * push, halfB + 8, Math.max(halfB + 8, railWidth - halfB - RAIL_RIGHT_PAD));
        }
      }
    }

    // Update particles
    if (particles.length > 0) {
      const next = [];
      for (const p of particles) {
        p.life -= dt;
        if (p.life <= 0) continue;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        next.push(p);
      }
      particles = next;
    }

    // Update paper airplane projectiles
    if (paperPlanes.length > 0) {
      const nextPlanes = [];
      for (const pl of paperPlanes) {
        pl.life -= dt;
        if (pl.life <= 0 || pl.x < -30 || pl.x > railWidth + 30) continue;
        pl.x += pl.vx * dt;
        pl.y += pl.vy * dt + Math.sin(elapsed * 5 + pl.life * 2) * 14 * dt;
        pl.vy += 26 * dt;
        nextPlanes.push(pl);
      }
      paperPlanes = nextPlanes;
    }
  }

  function step(rawDt) {
    const dt = clamp(Number.isFinite(rawDt) ? rawDt : FIXED_DT, 0, MAX_DT);
    accumulator += dt;
    let steps = 0;
    while (accumulator + 1e-6 >= FIXED_DT && steps < MAX_SUBSTEPS) {
      stepFixed(FIXED_DT);
      accumulator = Math.max(0, accumulator - FIXED_DT);
      steps += 1;
    }
  }

  function setActorScale(s) {
    const num = Number(s);
    if (Number.isFinite(num) && num >= 0.6 && num <= 2.5) {
      actorScale = num;
    }
  }

  function setHeroRightOnly(flag) {
    const next = Boolean(flag);
    const transitioning = next && !heroRightOnly;
    heroRightOnly = next;
    const leftSafe = heroRightOnly && railWidth >= 420 ? railWidth * 0.52 : 0;
    const heroFracs = [0.60, 0.82, 0.70, 0.90];
    actors.forEach((a, idx) => {
      const halfVisW = a.w * 0.5 * actorScale;
      const minX = Math.max(halfVisW + 8, leftSafe + halfVisW);
      const maxX = Math.max(minX, railWidth - halfVisW - RAIL_RIGHT_PAD);
      if (transitioning && a.x < minX) {
        a.x = clamp(railWidth * (heroFracs[idx] ?? 0.72), minX, maxX);
      } else {
        a.x = clamp(a.x, minX, maxX);
      }
    });
  }

  function setRailWidth(width) {
    railWidth = Math.max(180, Number(width) || 640);
    const leftSafe = heroRightOnly && railWidth >= 420 ? railWidth * 0.52 : 0;
    for (const a of actors) {
      const halfVisW = a.w * 0.5 * actorScale;
      const minX = Math.max(halfVisW + 8, leftSafe + halfVisW);
      const maxX = Math.max(minX, railWidth - halfVisW - RAIL_RIGHT_PAD);
      a.x = clamp(a.x, minX, maxX);
    }
  }

  function setReducedMotion(flag) {
    reducedMotion = Boolean(flag);
    if (reducedMotion) {
      for (const a of actors) {
        a.flyTimer = 0;
        a.zoomiesTimer = 0;
      }
      particles = [];
    }
  }

  function getSnapshot() {
    return {
      elapsed,
      railWidth,
      floorY,
      rainbowTimer,
      carnivalTimer,
      congaTimer,
      sessionMode,
      lastSessionEvent,
      maxStackHeight,
      particleCount: particles.length,
      paperPlaneCount: paperPlanes.length,
      actors: actors.map((a) => ({
        id: a.id,
        name: a.name,
        x: a.x,
        y: a.y,
        vx: a.vx,
        vy: a.vy,
        w: a.w,
        h: a.h,
        facing: a.facing,
        state: a.state,
        blinking: a.blinking,
        grounded: a.grounded,
        dragging: a.dragging,
        parachuting: a.parachuting,
        parachuteAge: a.parachuteAge,
        dashPhase: a.dashPhase,
        dashAlpha: a.dashAlpha,
        activeProp: resolveActiveProp(a),
        emotion: a.emotion,
        mountIntent: a.mountIntent ? { hostId: a.mountIntent.hostId, phase: a.mountIntent.phase } : null,
        sleepMode: a.sleepMode,
        riderOf: a.riderOf,
        stackHoldTimer: a.stackHoldTimer,
        quote: a.quote,
        scaleX: a.scaleX,
        scaleY: a.scaleY,
        rotDeg: a.rotDeg,
        airborne: !a.grounded || a.flyTimer > 0 || a.parachuting,
      })),
    };
  }

  return {
    actors,
    getParticles: () => particles,
    getPaperPlanes: () => paperPlanes,
    step,
    stepFixed,
    setRailWidth,
    setActorScale,
    setHeroRightOnly,
    setAvoidZones,
    setReducedMotion,
    setPointer,
    beginDrag,
    moveDrag,
    endDrag,
    poke,
    triggerSpecialTrick,
    triggerZoomies,
    triggerRainbow,
    triggerFlight,
    triggerStackTower,
    triggerUnstack,
    triggerCarnival,
    triggerSleepToggle,
    triggerConga,
    triggerHighFive,
    triggerBubbleRing,
    triggerSomersault,
    triggerParachute,
    triggerEmotion,
    triggerSkit,
    startMountApproach,
    launchPaperPlane,
    setDemoProp,
    resolveActiveProp,
    notifySessionEvent,
    onTypingActivity,
    onKeyInput,
    getSnapshot,
    getStats: () => ({
      companionCount: actors.length,
      maxStackHeight,
      rainbowTimer,
      carnivalTimer,
      sessionMode,
      lastSessionEvent,
      particleCount: particles.length,
      paperPlaneCount: paperPlanes.length,
      sleepingAll: actors.every((a) => a.sleepMode),
    }),
  };
}

/* -------------------------------------------------------------------------- */
/* DOM + Canvas2D adapter mounted above DSH composer card                     */
/* -------------------------------------------------------------------------- */

export function mountWhaleCompanions(configStore, opts = {}) {
  const doc = 'doc' in opts ? opts.doc : typeof document !== 'undefined' ? document : null;
  const win = 'win' in opts ? opts.win : typeof window !== 'undefined' ? window : null;

  let disposed = false;
  let stage = null;
  let fxCanvas = null;
  let fxCtx = null;
  let actorNodes = new Map();
  let decorHitboxes = new Map();
  let lastDecorHitboxKey = '';
  let targetEl = null;
  let railWidth = 640;
  let stageLeft = 0;
  let stageTop = 0;
  let hasTarget = false;
  let hiddenByPluginView = false;
  let isHeroPhase = false;
  let resizeObserver = null;
  let mutationObserver = null;
  let rescanTimer = 0;
  let focusMigrateTimer = 0;
  let migrationCanvas = null;
  let migrationState = null;
  const extraDecorStages = new Map(); // composerEl -> { el, canvas, ctx, decor, w, left, top }
  let cachedAvoidZones = [];
  let lastDomScanAt = -99999;
  let lastComposerScanAt = -99999;
  let composersDirty = true;
  let lastSessionScanTimer = 0;
  let lastAlertText = '';
  let rafId = 0;
  let layoutRafId = 0;
  let lastFrameMs = 0;
  let dpr = 1;

  const seasonalDecor = createSeasonalDecorState({
    width: railWidth,
    height: STAGE_HEIGHT,
  });
  let sessionObserver = null;
  let lastStopButtonVisible = false;
  let lastSessionTitle = '';

  function getActiveSeasonalTheme() {
    const cfg = configStore?.get?.() ?? {};
    if (cfg?.preset === 'silent') return 'off';
    return resolveSeasonalTheme(cfg?.seasonalTheme ?? 'auto');
  }

  function getDecorStyle() {
    const cfg = configStore?.get?.() ?? {};
    const s = String(cfg?.decorStyle ?? 'pixel').trim().toLowerCase();
    return s === 'painted' ? 'painted' : 'pixel';
  }

  const rig = createCompanionRig({
    railWidth,
    reducedMotion: Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    onFootStep: (x, y, dir) => {
      seasonalDecor.emitFootPuff(x, y, getActiveSeasonalTheme(), dir);
    },
  });

  const cleanups = [];
  const setTimer = (cb, ms) => (typeof win?.setTimeout === 'function' ? win.setTimeout(cb, ms) : 0);
  const clearTimer = (id) => {
    if (id && typeof win?.clearTimeout === 'function') win.clearTimeout(id);
  };
  const reqRaf = (cb) =>
    typeof win?.requestAnimationFrame === 'function' ? win.requestAnimationFrame(cb) : 0;
  const cancelRaf = (id) => {
    if (id && typeof win?.cancelAnimationFrame === 'function') win.cancelAnimationFrame(id);
  };

  function isEnabled() {
    const cfg = configStore?.get?.() ?? {};
    if (!cfg?.modules?.whaleCompanions) return false;
    if (cfg?.preset === 'silent') return false;
    return true;
  }

  function ensureStageDom() {
    if (stage || !doc?.createElement) return stage;
    ensureCompanionStyle(doc);
    stage = doc.createElement('div');
    if (!stage.ownerDocument) stage.ownerDocument = doc;
    stage.setAttribute('data-dsh-whale-companions', 'stage');
    stage.setAttribute('data-dsh-prism-mascot-stage', 'true');
    stage.className = 'dsh-prism-companions-stage';
    stage.style.position = 'fixed';
    stage.style.left = '0px';
    stage.style.top = '0px';
    stage.style.width = `${railWidth}px`;
    stage.style.height = `${STAGE_HEIGHT}px`;
    stage.style.pointerEvents = 'none';
    stage.style.zIndex = String(STAGE_Z_INDEX);
    stage.style.overflow = 'visible';
    stage.style.display = 'none';

    fxCanvas = doc.createElement('canvas');
    fxCanvas.className = 'dsh-prism-companions-fx';
    fxCanvas.setAttribute('aria-hidden', 'true');
    fxCanvas.width = railWidth;
    fxCanvas.height = STAGE_HEIGHT;
    try {
      fxCtx = fxCanvas.getContext?.('2d') ?? null;
    } catch {
      fxCtx = null;
    }
    stage.appendChild(fxCanvas);

    for (const actor of rig.actors) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'dsh-prism-companion-actor';
      btn.setAttribute('data-companion-id', actor.id);
      btn.setAttribute('aria-label', actor.name);
      btn.style.width = `${actor.w}px`;
      btn.style.height = `${actor.h}px`;

      const cv = doc.createElement('canvas');
      cv.className = 'dsh-prism-companion-canvas';
      cv.setAttribute('aria-hidden', 'true');
      cv.width = actor.w + PROP_PAD_SIDE * 2;
      cv.height = actor.h + PROP_PAD_TOP;
      cv.style.position = 'absolute';
      cv.style.width = `${actor.w + PROP_PAD_SIDE * 2}px`;
      cv.style.height = `${actor.h + PROP_PAD_TOP}px`;
      cv.style.left = `-${PROP_PAD_SIDE}px`;
      cv.style.top = `-${PROP_PAD_TOP}px`;
      let ctx = null;
      try {
        ctx = cv.getContext?.('2d') ?? null;
      } catch {
        ctx = null;
      }

      const bubble = doc.createElement('span');
      bubble.className = 'dsh-prism-companion-bubble';
      bubble.setAttribute('data-visible', 'false');

      btn.appendChild(cv);
      btn.appendChild(bubble);
      stage.appendChild(btn);

      // Drag & click handling (distinct from pure clicks via DRAG_THRESHOLD_PX)
      let dragSession = null;
      let lastPointerDoubleAt = 0;
      const onPointerDown = (e) => {
        if (disposed) return;
        const px = (e?.clientX ?? 0) - stageLeft;
        const py = (e?.clientY ?? 0) - stageTop;
        dragSession = {
          pointerId: e?.pointerId,
          startX: e?.clientX ?? 0,
          startY: e?.clientY ?? 0,
          dragging: false,
          lastT: Date.now(),
        };
        try {
          btn.setPointerCapture?.(e?.pointerId);
        } catch {
          // Ignore inactive/synthetic pointer capture errors
        }
        e?.stopPropagation?.();
        void px;
        void py;
      };
      const onPointerMove = (e) => {
        if (!dragSession || disposed) return;
        const dx = (e?.clientX ?? 0) - dragSession.startX;
        const dy = (e?.clientY ?? 0) - dragSession.startY;
        const now = Date.now();
        const px = (e?.clientX ?? 0) - stageLeft;
        const py = (e?.clientY ?? 0) - stageTop;
        if (!dragSession.dragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
          dragSession.dragging = true;
          btn.setAttribute('data-dragging', 'true');
          rig.beginDrag(actor.id, px, py);
          ensureLoopRunning();
        }
        if (dragSession.dragging) {
          const dt = Math.max(0.008, (now - dragSession.lastT) / 1000);
          rig.moveDrag(actor.id, px, py, dt);
          dragSession.lastT = now;
        }
      };
      const onPointerUp = (e) => {
        if (!dragSession || disposed) return;
        const wasDragging = dragSession.dragging;
        const pid = dragSession.pointerId;
        dragSession = null;
        try {
          btn.releasePointerCapture?.(pid);
        } catch {
          // Ignore inactive/synthetic pointer capture errors
        }
        btn.removeAttribute('data-dragging');
        if (wasDragging) {
          rig.endDrag(actor.id);
        } else {
          const now = Date.now();
          const prevState = actor.state;
          rig.poke(actor.id, now);
          if (actor.state === 'fly' || (actor.id === 'coral-crab' && actor.rotDeg >= 300) || (actor.id === 'mini-crab' && actor.zoomiesTimer > 0 && prevState !== 'run')) {
            lastPointerDoubleAt = now;
          }
          ensureLoopRunning();
        }
        void e;
      };
      const onDoubleClick = (e) => {
        if (disposed) return;
        e?.stopPropagation?.();
        if (Date.now() - lastPointerDoubleAt < 380) return;
        lastPointerDoubleAt = Date.now();
        rig.triggerSpecialTrick(actor.id);
        ensureLoopRunning();
      };

      btn.addEventListener?.('pointerdown', onPointerDown);
      btn.addEventListener?.('pointermove', onPointerMove);
      btn.addEventListener?.('pointerup', onPointerUp);
      btn.addEventListener?.('pointercancel', onPointerUp);
      btn.addEventListener?.('dblclick', onDoubleClick);

      actorNodes.set(actor.id, {
        actor,
        btn,
        cv,
        ctx,
        bubble,
        lastFrameKey: '',
      });
    }

    const host = opts.container || doc.body || doc.documentElement;
    host?.appendChild?.(stage);
    return stage;
  }

  function syncFxCanvasSize() {
    if (!fxCanvas) return;
    dpr = clamp(Number(win?.devicePixelRatio) || 1, 1, 2);
    const w = Math.max(120, Math.round(railWidth));
    const h = STAGE_HEIGHT;
    if (fxCanvas.width !== Math.round(w * dpr) || fxCanvas.height !== Math.round(h * dpr)) {
      fxCanvas.width = Math.round(w * dpr);
      fxCanvas.height = Math.round(h * dpr);
      fxCanvas.style.width = `${w}px`;
      fxCanvas.style.height = `${h}px`;
    }
  }

  let lastStageGeomKey = '';

  function scanForeignPetAvoidZones() {
    const zones = [];
    if (!doc || typeof doc.querySelectorAll !== 'function' || railWidth <= 0) return zones;
    const actorScale = getResponsiveTier(railWidth).actorScale;
    const bandHeight = Math.max(76, Math.round(74 * actorScale));
    const bandTop = stageTop + (STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP) - bandHeight;
    const bandBottom = stageTop + (STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP) + 8;
    const seen = new Set();
    const pushRect = (r) => {
      if (!r || r.width < 12 || r.height < 12) return;
      const overlapX0 = Math.max(stageLeft, r.left);
      const overlapX1 = Math.min(stageLeft + railWidth, r.right);
      const overlapY0 = Math.max(bandTop, r.top);
      const overlapY1 = Math.min(bandBottom, r.bottom);
      if (overlapX1 > overlapX0 && overlapY1 > overlapY0) {
        zones.push({
          x0: Math.max(0, Math.round(overlapX0 - stageLeft)),
          x1: Math.min(railWidth, Math.round(overlapX1 - stageLeft)),
        });
      }
    };
    try {
      // Prefer the visible clickable hitbox (.dsh-pet-hit) over the huge transparent 16:9 wrapper (.dsh-pet-stage).
      for (const root of doc.querySelectorAll(FOREIGN_PET_SPRITE_SELECTOR)) {
        if (!root || seen.has(root) || root.isConnected === false || !isElementVisible(root, win)) continue;
        // Skip nested stage if its root wrapper was already scanned
        const parentRoot = root.parentElement?.closest?.(FOREIGN_PET_SPRITE_SELECTOR);
        if (parentRoot && seen.has(parentRoot)) continue;
        seen.add(root);
        const hits = typeof root.querySelectorAll === 'function' ? Array.from(root.querySelectorAll('.dsh-pet-hit')) : [];
        const visHits = hits.filter((h) => h && h.isConnected !== false && isElementVisible(h, win));
        if (visHits.length > 0) {
          for (const h of visHits) pushRect(h.getBoundingClientRect?.());
        } else {
          pushRect(root.getBoundingClientRect?.());
        }
      }
    } catch {
      // ignore selector quirks
    }
    return zones;
  }

  function syncDecorHitboxes(activeSeason, floorY, hideLeftCorner = false) {
    if (!stage || !doc?.createElement) return;
    const key = `${activeSeason}:${Math.round(railWidth)}:${Math.round(floorY)}:${hideLeftCorner ? 1 : 0}`;
    if (key === lastDecorHitboxKey) return;
    lastDecorHitboxKey = key;

    for (const node of decorHitboxes.values()) node.remove?.();
    decorHitboxes.clear();

    const zones = getInteractiveZones(railWidth, floorY, activeSeason, { hideLeftCorner });
    for (const z of zones) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'dsh-prism-decor-hitbox';
      btn.setAttribute('data-decor-zone', z.id);
      btn.setAttribute('aria-label', z.label);
      btn.style.left = `${Math.round(z.x)}px`;
      btn.style.top = `${Math.round(z.y)}px`;
      btn.style.width = `${Math.round(z.w)}px`;
      btn.style.height = `${Math.round(z.h)}px`;
      btn.addEventListener?.('click', (e) => {
        if (disposed) return;
        e?.stopPropagation?.();
        const cx = z.x + z.w * 0.5;
        const cy = z.y + z.h * 0.5;
        seasonalDecor.interactAt(cx, cy, getActiveSeasonalTheme());
        ensureLoopRunning();
      });
      stage.appendChild(btn);
      decorHitboxes.set(z.id, btn);
    }
  }

  function getResponsiveTier(w) {
    const cfgScale = Number(configStore?.get?.()?.petScale);
    const base = Number.isFinite(cfgScale) ? clamp(cfgScale, 0.6, 2.2) : 1.4;
    if (w >= 520) return { tier: 'wide', actorScale: Math.round(base * 100) / 100, hideMinis: false };
    if (w >= 340) return { tier: 'medium', actorScale: Math.round(base * 0.82 * 100) / 100, hideMinis: false };
    return { tier: 'narrow', actorScale: Math.round(base * 0.68 * 100) / 100, hideMinis: true };
  }

  function findAllVisibleComposers() {
    const found = [];
    if (!doc || typeof doc.querySelectorAll !== 'function') return found;
    const seen = new Set();
    const pushIfValid = (el) => {
      if (!el || seen.has(el) || el.isConnected === false || containsHeroPhrase(el) || isForeignPetElement(el)) return;
      if (!isElementVisible(el, win)) return;
      const r = el.getBoundingClientRect?.();
      if (!r || r.width < 120 || r.height < 24) return;
      seen.add(el);
      found.push(el);
    };
    try {
      for (const el of doc.querySelectorAll(COMPOSER_CARD_SELECTORS)) pushIfValid(el);
      for (const inp of doc.querySelectorAll(COMPOSER_INPUT_SELECTORS)) {
        const resolved = resolveEnclosingComposerCard(inp);
        if (resolved) pushIfValid(resolved);
      }
    } catch {
      // ignore selector quirks
    }
    return found;
  }

  function clearExtraDecorStages() {
    for (const entry of extraDecorStages.values()) {
      entry.el.remove?.();
    }
    extraDecorStages.clear();
  }

  function syncExtraDecorStages(enabled, hidden, activeSeason, decorStyle, isDark, forceScan = false) {
    if (!doc || !enabled || hidden) {
      clearExtraDecorStages();
      return;
    }
    const nowMs = Date.now();
    if (forceScan || nowMs - lastDomScanAt >= 300) {
      lastDomScanAt = nowMs;
      cachedAvoidZones = scanForeignPetAvoidZones();
      rig.setAvoidZones(cachedAvoidZones);
      if (activeSeason === 'off') {
        clearExtraDecorStages();
        return;
      }
      if (forceScan || composersDirty || nowMs - lastComposerScanAt >= 1000) {
        composersDirty = false;
        lastComposerScanAt = nowMs;
        const others = findAllVisibleComposers().filter((el) => el !== targetEl);
        const keepSet = new Set(others);
        for (const [el, entry] of [...extraDecorStages.entries()]) {
          if (!keepSet.has(el)) {
            entry.el.remove?.();
            extraDecorStages.delete(el);
          }
        }
        const host = opts.container || doc.body || doc.documentElement;
        for (const comp of others) {
          const r = comp.getBoundingClientRect();
          const w = Math.max(120, Math.round(r.width));
          const left = Math.round(r.left);
          const top = Math.round(r.top) - (STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP);
          let entry = extraDecorStages.get(comp);
          if (!entry && doc.createElement) {
            const el = doc.createElement('div');
            el.setAttribute('data-dsh-prism-decor-stage', 'true');
            el.style.position = 'fixed';
            el.style.pointerEvents = 'none';
            el.style.overflow = 'visible';
            el.style.zIndex = String(STAGE_Z_INDEX - 1);
            const cv = doc.createElement('canvas');
            cv.style.display = 'block';
            cv.style.width = `${w}px`;
            cv.style.height = `${STAGE_HEIGHT}px`;
            cv.style.pointerEvents = 'none';
            el.appendChild(cv);
            host?.appendChild?.(el);
            const decor = createSeasonalDecorState({ width: w, height: STAGE_HEIGHT });
            entry = { el, canvas: cv, ctx: cv.getContext?.('2d') ?? null, decor, w, left, top };
            extraDecorStages.set(comp, entry);
          }
          if (!entry) continue;
          entry.w = w;
          entry.left = left;
          entry.top = top;
          setStyleIfChanged(entry.el, 'left', `${left}px`);
          setStyleIfChanged(entry.el, 'top', `${top}px`);
          setStyleIfChanged(entry.el, 'width', `${w}px`);
          setStyleIfChanged(entry.el, 'height', `${STAGE_HEIGHT}px`);
          entry.decor.resize(w, STAGE_HEIGHT);
        }
      }
    }
    for (const entry of extraDecorStages.values()) {
      const w = entry.w;
      if (entry.canvas.width !== Math.round(w * dpr) || entry.canvas.height !== Math.round(STAGE_HEIGHT * dpr)) {
        entry.canvas.width = Math.round(w * dpr);
        entry.canvas.height = Math.round(STAGE_HEIGHT * dpr);
        entry.canvas.style.width = `${w}px`;
        entry.canvas.style.height = `${STAGE_HEIGHT}px`;
      }
      if (entry.ctx) {
        entry.ctx.save();
        entry.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        entry.ctx.clearRect(0, 0, w, STAGE_HEIGHT);
        const fy = STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP;
        renderSeasonalDecorBack(entry.ctx, entry.decor, w, STAGE_HEIGHT, fy, activeSeason, isDark, decorStyle, { hideLeftCorner: true });
        renderSeasonalDecorFront(entry.ctx, entry.decor, activeSeason, isDark, decorStyle, { width: w, height: STAGE_HEIGHT, floorY: fy });
        entry.ctx.restore();
      }
    }
  }

  function renderFrame() {
    if (!stage || disposed) return;
    const cfg = configStore?.get?.() ?? {};
    const accentId = cfg?.accent || 'default';
    const isDark = Boolean(configStore?.resolveDark?.() ?? true);
    const activeSeason = getActiveSeasonalTheme();
    const decorStyle = getDecorStyle();
    const glowColor = getAccentGlowColor(accentId);
    const snap = rig.getSnapshot();
    const layoutInfo = getResponsiveTier(railWidth);
    const decorInfo = getDecorLayoutTier(railWidth);

    setAttrIfChanged(stage, 'data-rainbow', snap.rainbowTimer > 0);
    setAttrIfChanged(stage, 'data-season', activeSeason);
    setAttrIfChanged(stage, 'data-decor-style', decorStyle);
    setAttrIfChanged(stage, 'data-layout-tier', layoutInfo.tier);
    setAttrIfChanged(stage, 'data-hero-phase', isHeroPhase);
    setStyleIfChanged(stage, 'pointerEvents', 'none');
    setStyleIfChanged(stage, 'zIndex', STAGE_Z_INDEX);
    syncDecorHitboxes(activeSeason, snap.floorY, isHeroPhase);
    void decorInfo;

    // 1. Render seasonal back decor + particle FX + paper planes + seasonal front particles
    if (fxCtx) {
      fxCtx.save();
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.clearRect(0, 0, railWidth, STAGE_HEIGHT);
      renderSeasonalDecorBack(fxCtx, seasonalDecor, railWidth, STAGE_HEIGHT, snap.floorY, activeSeason, isDark, decorStyle, {
        hideLeftCorner: isHeroPhase,
      });
      if (snap.rainbowTimer > 0) {
        const pulse = Math.min(1, snap.rainbowTimer / 0.8);
        const grad = fxCtx.createLinearGradient(0, STAGE_HEIGHT - 12, railWidth, STAGE_HEIGHT - 12);
        RAINBOW_COLORS.forEach((c, idx) => grad.addColorStop(idx / (RAINBOW_COLORS.length - 1), c));
        fxCtx.globalAlpha = 0.4 * pulse;
        fxCtx.fillStyle = grad;
        fxCtx.fillRect(0, STAGE_HEIGHT - 10, railWidth, 3);
      } else if (snap.actors.some((a) => a.airborne)) {
        fxCtx.globalAlpha = 0.14;
        fxCtx.fillStyle = glowColor;
        fxCtx.fillRect(0, STAGE_HEIGHT - 9, railWidth, 1);
      }
      for (const p of rig.getParticles()) {
        renderParticle(fxCtx, p);
      }
      for (const pl of rig.getPaperPlanes()) {
        drawPaperPlane(fxCtx, pl);
      }
      renderSeasonalDecorFront(fxCtx, seasonalDecor, activeSeason, isDark, decorStyle, {
        width: railWidth,
        height: STAGE_HEIGHT,
        floorY: snap.floorY,
      });
      fxCtx.restore();
    }
    syncExtraDecorStages(isEnabled(), hiddenByPluginView, activeSeason, decorStyle, isDark);

    // 2. Render each pixel companion sprite, seasonal outfit & action prop (whales hover gently with zero legs!)
    const sTier = layoutInfo.actorScale;
    rig.setActorScale(sTier);
    for (const a of snap.actors) {
      const entry = actorNodes.get(a.id);
      if (!entry) continue;
      const { btn, ctx, bubble } = entry;
      const isHiddenMini = layoutInfo.hideMinis && a.id.startsWith('mini-');
      const isMigrating = Boolean(migrationState && migrationState.flights.some((f) => f.actorId === a.id && !f.landed));
      const liveActor = rig.actors.find((x) => x.id === a.id);
      const isSkyHidden = Boolean(liveActor?.skyLaunched && a.y < -100);
      setStyleIfChanged(btn, 'display', isHiddenMini ? 'none' : '');
      setStyleIfChanged(btn, 'visibility', isMigrating || isSkyHidden ? 'hidden' : '');
      if (isHiddenMini) continue;

      const isWhale = a.id.includes('whale');
      const whaleBob = isWhale && a.grounded && !a.sleepMode
        ? -Math.round(2 + Math.sin((liveActor?.animPhase ?? 0) * 1.1) * 2.2)
        : 0;
      const left = Math.round(a.x - a.w * 0.5);
      const top = Math.round(a.y - a.h + whaleBob);
      setAttrIfChanged(btn, 'data-airborne', a.airborne || whaleBob < -2);
      setAttrIfChanged(btn, 'data-state', a.state);
      setAttrIfChanged(btn, 'data-prop', a.activeProp || 'none');
      setStyleIfChanged(
        btn,
        'transform',
        `translate3d(${left}px, ${top}px, 0) scale(${(a.facing * a.scaleX * sTier).toFixed(3)}, ${(a.scaleY * sTier).toFixed(3)}) rotate(${a.rotDeg.toFixed(1)}deg)`,
      );

      // Counter-flip bubble so text always reads left-to-right (hidden when petSpeechBubble is off)
      const speechBubbleEnabled = Boolean(configStore?.get?.()?.petSpeechBubble);
      const invSign = a.facing < 0 ? -1 : 1;
      if (bubble) {
        if (!speechBubbleEnabled) {
          setStyleIfChanged(bubble, 'display', 'none');
          setAttrIfChanged(bubble, 'data-visible', 'false');
        } else {
          setStyleIfChanged(bubble, 'display', '');
          setStyleIfChanged(
            bubble,
            'transform',
            `translateX(-50%) scaleX(${invSign}) translateY(${a.quote ? '-2px' : '0'})`,
          );
          if (a.quote) {
            if (bubble.textContent !== a.quote) bubble.textContent = a.quote;
            setAttrIfChanged(bubble, 'data-visible', 'true');
          } else {
            setAttrIfChanged(bubble, 'data-visible', 'false');
          }
        }
      }

      if (ctx) {
        const spriteDef = COMPANION_SPRITES[a.id];
        const stateKey = a.blinking && spriteDef.frames.blink ? 'blink' : a.state;
        const frames = spriteDef.frames[stateKey] ?? spriteDef.frames.idle;
        const frameIdx =
          frames.length > 1 ? Math.floor(liveActor?.animPhase ?? 0) % frames.length : 0;
        const animTick = activeSeason === 'off' && !a.activeProp && !a.emotion ? '0' : `${Math.floor(seasonalDecor.time * 10)}`;
        const frameKey = `${a.id}:${stateKey}:${frameIdx}:${accentId}:${isDark ? 'd' : 'l'}:${activeSeason}:${a.activeProp || 'none'}:${a.emotion || 'none'}:${animTick}`;
        if (entry.lastFrameKey !== frameKey) {
          entry.lastFrameKey = frameKey;
          ctx.setTransform?.(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, a.w + PROP_PAD_SIDE * 2, a.h + PROP_PAD_TOP);
          ctx.imageSmoothingEnabled = false;
          const pal = resolveCompanionPalette(a.id, accentId, isDark);
          drawPixelMatrix(ctx, frames[frameIdx], pal, spriteDef.pixelScale, PROP_PAD_SIDE, PROP_PAD_TOP);
          ctx.save();
          try {
            ctx.translate(a.w * 0.5 + PROP_PAD_SIDE, a.h + PROP_PAD_TOP);
            if (activeSeason !== 'off') {
              drawSeasonalOutfit(ctx, liveActor || a, activeSeason, spriteDef.pixelScale, seasonalDecor.time);
            }
            if (a.activeProp) {
              drawActorProp(ctx, liveActor || a, a.activeProp, activeSeason, seasonalDecor.time);
            }
            if (a.emotion) {
              drawEmotionBadge(ctx, liveActor || a, a.emotion, seasonalDecor.time);
            }
          } finally {
            ctx.restore();
          }
        }
      }
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelRaf(rafId);
      rafId = 0;
    }
    lastFrameMs = 0;
  }

  function loop(ts) {
    rafId = 0;
    if (disposed || !isEnabled() || !hasTarget || hiddenByPluginView || doc?.hidden) return;
    const now = Number.isFinite(ts) ? ts : Date.now();
    const dt = lastFrameMs ? Math.min(MAX_DT, Math.max(0, (now - lastFrameMs) / 1000)) : FIXED_DT;
    lastFrameMs = now;
    const reduced = Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    rig.step(dt);
    const activeSeason = getActiveSeasonalTheme();
    seasonalDecor.step(dt, activeSeason, reduced);
    for (const entry of extraDecorStages.values()) {
      entry.decor.step(dt, activeSeason, reduced);
    }
    stepMigrationOverlay(dt);
    renderFrame();
    rafId = reqRaf(loop);
  }

  function ensureLoopRunning() {
    if (disposed || !isEnabled() || !hasTarget || hiddenByPluginView || doc?.hidden) return;
    if (!rafId) {
      lastFrameMs = 0;
      rafId = reqRaf(loop);
    }
  }

  function measureTarget() {
    if (disposed) return;
    hiddenByPluginView = syncNonChatViewAttribute(doc, win);
    const enabled = isEnabled();
    if (!enabled || hiddenByPluginView || !stage || doc?.hidden) {
      if (stage && (!enabled || hiddenByPluginView)) stage.style.display = 'none';
      clearExtraDecorStages();
      if (!enabled || hiddenByPluginView) hasTarget = false;
      stopLoop();
      return;
    }
    if (!targetEl || targetEl.isConnected === false || typeof targetEl.getBoundingClientRect !== 'function') {
      stage.style.display = 'none';
      clearExtraDecorStages();
      hasTarget = false;
      stopLoop();
      return;
    }
    if (!isElementVisible(targetEl, win)) {
      stage.style.display = 'none';
      clearExtraDecorStages();
      hasTarget = false;
      stopLoop();
      return;
    }
    const rect = targetEl.getBoundingClientRect();
    if (!rect || rect.width < 60 || rect.height < 18) {
      stage.style.display = 'none';
      clearExtraDecorStages();
      hasTarget = false;
      stopLoop();
      return;
    }

    // Detect new-session hero phase: keep stage anchored directly to composer top edge (AGY-style snowdrift!)
    // while keeping left workspace/mode bar strictly above (z-index: 32), hiding left corner decor,
    // and keeping pets on the right side of the composer top border.
    const heroNode = doc?.querySelector?.('[data-phase="hero"], [data-content-phase="hero"], [data-dsh-prism-home-stage="true"]');
    const metaBar = doc?.querySelector?.('[data-dsh-prism-composer-meta="true"], [class*="heroWorkspaceRow"], [class*="workspaceRow"]');
    const metaVisible = Boolean(metaBar && isElementVisible(metaBar, win) && typeof metaBar.getBoundingClientRect === 'function');
    isHeroPhase = Boolean(heroNode || metaVisible);

    const nextLeft = Math.round(rect.left);
    const nextTop = Math.round(rect.top) - (STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP);
    const nextRailW = Math.max(120, Math.round(rect.width));
    const nextHeroRight = isHeroPhase && metaVisible;
    const geomKey = `${nextLeft}:${nextTop}:${nextRailW}:${isHeroPhase ? 1 : 0}:${nextHeroRight ? 1 : 0}`;
    const changed = geomKey !== lastStageGeomKey || !hasTarget || stage.style.display !== 'block';
    lastStageGeomKey = geomKey;

    hasTarget = true;
    stageLeft = nextLeft;
    stageTop = nextTop;
    railWidth = nextRailW;
    if (changed) {
      rig.setActorScale(getResponsiveTier(railWidth).actorScale);
      rig.setRailWidth(railWidth);
      rig.setHeroRightOnly(nextHeroRight);
      seasonalDecor.resize(railWidth, STAGE_HEIGHT);

      setStyleIfChanged(stage, 'left', `${stageLeft}px`);
      setStyleIfChanged(stage, 'top', `${stageTop}px`);
      setStyleIfChanged(stage, 'width', `${railWidth}px`);
      setStyleIfChanged(stage, 'height', `${STAGE_HEIGHT}px`);
      setStyleIfChanged(stage, 'display', 'block');
      setStyleIfChanged(stage, 'pointerEvents', 'none');
      setStyleIfChanged(stage, 'zIndex', String(STAGE_Z_INDEX));
      syncFxCanvasSize();
      renderFrame();
    } else if (!rafId) {
      renderFrame();
    }
    ensureLoopRunning();
  }

  function attachTarget(el) {
    if (el === targetEl) {
      measureTarget();
      return;
    }
    resizeObserver?.disconnect?.();
    resizeObserver = null;
    targetEl = el;
    if (targetEl && typeof win?.ResizeObserver === 'function') {
      try {
        resizeObserver = new win.ResizeObserver(() => measureTarget());
        resizeObserver.observe(targetEl);
        const seatEl = targetEl.closest?.('[data-composer-seat]');
        if (seatEl && seatEl !== targetEl) resizeObserver.observe(seatEl);
      } catch {
        resizeObserver = null;
      }
    }
    measureTarget();
  }

  function refreshTarget() {
    if (disposed) return;
    attachTarget(findComposerElement(doc, opts.target ?? null));
  }

  function scheduleRescan() {
    if (disposed || rescanTimer) return;
    rescanTimer = setTimer(() => {
      rescanTimer = 0;
      if (!disposed) refreshTarget();
    }, 180);
  }

  function onViewportChange() {
    if (disposed || layoutRafId) return;
    layoutRafId = reqRaf(() => {
      layoutRafId = 0;
      if (!disposed) measureTarget();
    });
  }

  function onDocInput(e) {
    if (disposed) return;
    onViewportChange();
    if (isEnabled() && hasTarget && !hiddenByPluginView && e?.target) {
      rig.onTypingActivity(Date.now());
    }
  }

  function onGlobalPointerMove(e) {
    if (disposed || !hasTarget || hiddenByPluginView || !isEnabled()) return;
    const px = (e?.clientX ?? -9999) - stageLeft;
    const py = (e?.clientY ?? -9999) - stageTop;
    if (px >= -24 && px <= railWidth + 24 && py >= -24 && py <= STAGE_HEIGHT + 40) {
      rig.setPointer(px, py);
    }
  }

  function cleanupMigrationOverlay() {
    migrationState = null;
    if (migrationCanvas) {
      migrationCanvas.remove?.();
      migrationCanvas = null;
    }
  }

  function stepMigrationOverlay(dt) {
    if (!migrationState || !doc) return;
    migrationState.elapsed += dt;
    let activeCount = 0;
    const vw = Number(win?.innerWidth) || 1280;
    const vh = Number(win?.innerHeight) || 800;
    const mCtx = migrationCanvas?.getContext?.('2d') ?? null;
    if (mCtx && migrationCanvas) {
      mCtx.save();
      mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mCtx.clearRect(0, 0, vw, vh);
    }
    const accentId = configStore?.get?.()?.accent || 'default';
    const isDark = Boolean(configStore?.resolveDark?.() ?? true);

    for (const f of migrationState.flights) {
      if (f.landed) continue;
      const localT = (migrationState.elapsed - f.delay) / MIGRATION_FLIGHT_S;
      if (localT >= 1) {
        f.landed = true;
        const live = rig.actors.find((x) => x.id === f.actorId);
        if (live) {
          live.x = clamp(f.destLocalX, live.w * 0.5 + 8, Math.max(live.w * 0.5 + 8, railWidth - live.w * 0.5 - RAIL_RIGHT_PAD));
          live.y = Math.max(live.h + 4, (STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP) - 82);
          live.vx = 0;
          live.vy = 16;
          live.grounded = false;
          live.parachuting = true;
          live.parachuteTimer = 5.0;
          live.parachuteAge = 0;
          live.state = 'idle';
        }
        continue;
      }
      activeCount += 1;
      const t = Math.max(0, Math.min(1, localT));
      const ease = 1 - Math.pow(1 - t, 2.2);
      const px = f.sx + (f.tx - f.sx) * ease;
      const arcLift = Math.sin(t * Math.PI) * 92;
      const py = f.sy + (f.ty - f.sy) * ease - arcLift;
      if (mCtx) {
        const spriteDef = COMPANION_SPRITES[f.actorId];
        const pal = resolveCompanionPalette(f.actorId, accentId, isDark);
        const frameArr = spriteDef.frames.fly ?? spriteDef.frames.idle;
        const facing = f.tx >= f.sx ? 1 : -1;
        mCtx.save();
        mCtx.translate(Math.round(px), Math.round(py));
        mCtx.scale(facing, 1);
        mCtx.imageSmoothingEnabled = false;
        drawPixelMatrix(mCtx, frameArr[0], pal, spriteDef.pixelScale, -(spriteDef.width * spriteDef.pixelScale) * 0.5, -(spriteDef.height * spriteDef.pixelScale));
        mCtx.restore();
      }
    }
    if (mCtx) mCtx.restore();
    if (activeCount === 0) {
      cleanupMigrationOverlay();
    }
  }

  function migrateToComposer(nextEl) {
    if (disposed || !nextEl || nextEl === targetEl || nextEl.isConnected === false) return false;
    if (!isElementVisible(nextEl, win)) return false;
    const oldRect = targetEl?.getBoundingClientRect?.();
    const hadOld = Boolean(oldRect && oldRect.width >= 60 && oldRect.height >= 18);
    const oldLeft = stageLeft;
    const oldTop = stageTop;
    const snapBefore = rig.getSnapshot();

    attachTarget(nextEl);
    if (!hasTarget) return false;

    const reduced = Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    if (!hadOld || reduced || !doc?.createElement) {
      return true;
    }

    cleanupMigrationOverlay();
    const vw = Number(win?.innerWidth) || 1280;
    const vh = Number(win?.innerHeight) || 800;
    const flights = snapBefore.actors.map((a, idx) => {
      const destFrac = [0.24, 0.72, 0.36, 0.60][idx] ?? 0.5;
      const destLocalX = clamp(railWidth * destFrac, a.w * 0.5 + 8, Math.max(a.w * 0.5 + 8, railWidth - a.w * 0.5 - RAIL_RIGHT_PAD));
      return {
        actorId: a.id,
        sx: oldLeft + a.x,
        sy: oldTop + a.y,
        tx: stageLeft + destLocalX,
        ty: stageTop + (STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP) - 82,
        destLocalX,
        delay: idx * 0.06,
        landed: false,
      };
    });

    migrationCanvas = doc.createElement('canvas');
    migrationCanvas.setAttribute('data-dsh-whale-migration', 'true');
    migrationCanvas.style.position = 'fixed';
    migrationCanvas.style.inset = '0';
    migrationCanvas.style.width = `${vw}px`;
    migrationCanvas.style.height = `${vh}px`;
    migrationCanvas.style.pointerEvents = 'none';
    migrationCanvas.style.zIndex = String(STAGE_Z_INDEX + 1);
    migrationCanvas.width = Math.round(vw * dpr);
    migrationCanvas.height = Math.round(vh * dpr);
    (doc.body || doc.documentElement)?.appendChild?.(migrationCanvas);
    migrationState = { elapsed: 0, flights };
    renderFrame();
    ensureLoopRunning();
    return true;
  }

  function onFocusIn(e) {
    if (disposed || !isEnabled() || hiddenByPluginView) return;
    const hitComposer = findComposerFromEventTarget(e?.target, doc);
    if (!hitComposer || hitComposer === targetEl) return;
    if (focusMigrateTimer) {
      clearTimer(focusMigrateTimer);
      focusMigrateTimer = 0;
    }
    focusMigrateTimer = setTimer(() => {
      focusMigrateTimer = 0;
      if (!disposed && hitComposer.isConnected !== false) {
        migrateToComposer(hitComposer);
      }
    }, FOCUS_MIGRATE_DEBOUNCE_MS);
  }

  function onGlobalKeyDown(e) {
    if (disposed || !isEnabled() || !hasTarget || hiddenByPluginView) return;
    if (isEditableEventTarget(e?.target)) return;
    if (rig.onKeyInput(e?.key)) {
      ensureLoopRunning();
    }
  }

  // Boot
  if (doc && win) {
    hiddenByPluginView = syncNonChatViewAttribute(doc, win);
    ensureStageDom();
    refreshTarget();

    if (typeof win.MutationObserver === 'function' && (doc.body || doc.documentElement)) {
      try {
        mutationObserver = new win.MutationObserver((records) => {
          if (disposed || isOnlyOwnMutations(records)) return;
          composersDirty = true;
          const nextHidden = syncNonChatViewAttribute(doc, win);
          if (nextHidden !== hiddenByPluginView) {
            hiddenByPluginView = nextHidden;
            measureTarget();
            return;
          }
          if (!hiddenByPluginView && (!targetEl || targetEl.isConnected === false)) {
            scheduleRescan();
          } else if (targetEl && targetEl.isConnected !== false) {
            onViewportChange();
          }
        });
        mutationObserver.observe(doc.body || doc.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['aria-selected', 'hidden', 'data-phase'],
        });

        // Debounced DSH session lifecycle detector (stop button / deduplicated error alert / session switch)
        sessionObserver = new win.MutationObserver((records) => {
          if (disposed || !isEnabled() || hiddenByPluginView || lastSessionScanTimer || isOnlyOwnMutations(records)) return;
          lastSessionScanTimer = setTimer(() => {
            lastSessionScanTimer = 0;
            if (disposed || !isEnabled() || hiddenByPluginView) return;
            try {
              const stopBtn = doc.querySelector?.('button[aria-label*="停止"], button[aria-label*="Stop" i], button[data-testid*="stop" i]');
              const stopVisible = Boolean(stopBtn && isElementVisible(stopBtn, win));
              if (stopVisible && !lastStopButtonVisible) {
                lastStopButtonVisible = true;
                rig.notifySessionEvent('streaming');
                ensureLoopRunning();
              } else if (!stopVisible && lastStopButtonVisible) {
                lastStopButtonVisible = false;
                rig.notifySessionEvent('session-end');
                ensureLoopRunning();
              }
              const alertEl = doc.querySelector?.('[role="alert"]');
              if (alertEl && isElementVisible(alertEl, win)) {
                const txt = String(alertEl.textContent || '').trim();
                if (txt && txt !== lastAlertText) {
                  lastAlertText = txt;
                  if (/error|failed|错误|报错|失败/i.test(txt)) {
                    rig.notifySessionEvent('session-error');
                    ensureLoopRunning();
                  } else if (/rate.?limit|限流|429/i.test(txt)) {
                    rig.notifySessionEvent('rate-limit');
                    ensureLoopRunning();
                  }
                }
              } else {
                lastAlertText = '';
              }
              const curTitle = String(doc.title || '');
              if (lastSessionTitle && curTitle !== lastSessionTitle) {
                rig.notifySessionEvent('session-switch');
                ensureLoopRunning();
              }
              lastSessionTitle = curTitle;
            } catch {
              // Ignore host DOM inspection quirks
            }
          }, 120);
        });
        sessionObserver.observe(doc.body || doc.documentElement, {
          childList: true,
          subtree: true,
        });
      } catch {
        mutationObserver = null;
      }
    }

    const bind = (target, evt, fn, options) => {
      if (!target?.addEventListener) return;
      target.addEventListener(evt, fn, options);
      cleanups.push(() => target.removeEventListener?.(evt, fn, options));
    };

    bind(win, 'resize', onViewportChange, { passive: true });
    bind(win, 'scroll', onViewportChange, { capture: true, passive: true });
    bind(doc, 'input', onDocInput, { capture: true, passive: true });
    bind(doc, 'focusin', onFocusIn, { capture: true, passive: true });
    bind(doc, 'pointerdown', onFocusIn, { capture: true, passive: true });
    bind(doc, 'visibilitychange', onViewportChange);
    bind(win, 'pointermove', onGlobalPointerMove, { passive: true });
    bind(win, 'keydown', onGlobalKeyDown);
  }

  const unsubscribeConfig =
    typeof configStore?.subscribe === 'function'
      ? configStore.subscribe(() => {
          if (disposed) return;
          const cfg = configStore.get?.() ?? {};
          rig.setReducedMotion(
            Boolean(cfg?.reducedMotion) ||
              Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
          );
          if (!cfg?.petSpeechBubble) {
            for (const a of rig.actors) {
              a.quote = '';
              a.quoteTimer = 0;
            }
            for (const entry of actorNodes.values()) {
              if (entry.bubble) {
                setStyleIfChanged(entry.bubble, 'display', 'none');
                setAttrIfChanged(entry.bubble, 'data-visible', 'false');
              }
            }
          }
          if (isEnabled() && doc && !stage) ensureStageDom();
          measureTarget();
        })
      : () => {};

  function update() {
    if (disposed) return;
    if (!configStore?.get?.()?.petSpeechBubble) {
      for (const a of rig.actors) {
        a.quote = '';
        a.quoteTimer = 0;
      }
      for (const entry of actorNodes.values()) {
        if (entry.bubble) {
          setStyleIfChanged(entry.bubble, 'display', 'none');
          setAttrIfChanged(entry.bubble, 'data-visible', 'false');
        }
      }
    }
    measureTarget();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    unsubscribeConfig();
    stopLoop();
    if (rescanTimer) {
      clearTimer(rescanTimer);
      rescanTimer = 0;
    }
    if (focusMigrateTimer) {
      clearTimer(focusMigrateTimer);
      focusMigrateTimer = 0;
    }
    if (lastSessionScanTimer) {
      clearTimer(lastSessionScanTimer);
      lastSessionScanTimer = 0;
    }
    cleanupMigrationOverlay();
    if (layoutRafId) {
      cancelRaf(layoutRafId);
      layoutRafId = 0;
    }
    resizeObserver?.disconnect?.();
    resizeObserver = null;
    mutationObserver?.disconnect?.();
    mutationObserver = null;
    sessionObserver?.disconnect?.();
    sessionObserver = null;
    while (cleanups.length > 0) cleanups.pop()();
    for (const node of decorHitboxes.values()) node.remove?.();
    decorHitboxes.clear();
    clearExtraDecorStages();
    actorNodes.clear();
    fxCanvas = null;
    fxCtx = null;
    stage?.remove?.();
    stage = null;
    releaseCompanionStyle(doc);
  }

  function getStats() {
    const enabled = isEnabled();
    const s = rig.getStats();
    return {
      active: !disposed && enabled && hasTarget && !hiddenByPluginView,
      sleeping: disposed || !enabled || !hasTarget || hiddenByPluginView,
      enabled: enabled && !disposed,
      companionCount: s.companionCount,
      maxStackHeight: s.maxStackHeight,
      rainbowTimer: s.rainbowTimer,
      carnivalTimer: s.carnivalTimer,
      particleCount: s.particleCount,
      sleepingAll: s.sleepingAll,
      hasTarget: !disposed && hasTarget,
      railWidth,
      backend: '2d',
      hiddenByPluginView,
    };
  }

  return {
    rig,
    update,
    refreshTarget,
    poke: (id) => {
      if (disposed) return;
      rig.poke(id, Date.now());
      renderFrame();
      ensureLoopRunning();
    },
    triggerRainbow: () => {
      if (disposed) return;
      rig.triggerRainbow();
      renderFrame();
      ensureLoopRunning();
    },
    triggerFlight: () => {
      if (disposed) return;
      rig.triggerFlight();
      renderFrame();
      ensureLoopRunning();
    },
    triggerStackTower: () => {
      if (disposed) return;
      rig.triggerStackTower();
      renderFrame();
      ensureLoopRunning();
    },
    triggerUnstack: () => {
      if (disposed) return false;
      const ok = rig.triggerUnstack();
      renderFrame();
      ensureLoopRunning();
      return ok;
    },
    migrateToComposer,
    triggerCarnival: () => {
      if (disposed) return;
      rig.triggerCarnival();
      renderFrame();
      ensureLoopRunning();
    },
    triggerSleepToggle: () => {
      if (disposed) return false;
      const sleeping = rig.triggerSleepToggle();
      renderFrame();
      ensureLoopRunning();
      return sleeping;
    },
    triggerConga: () => {
      if (disposed) return;
      rig.triggerConga();
      renderFrame();
      ensureLoopRunning();
    },
    triggerHighFive: () => {
      if (disposed) return;
      rig.triggerHighFive();
      renderFrame();
      ensureLoopRunning();
    },
    triggerBubbleRing: (id) => {
      if (disposed) return;
      rig.triggerBubbleRing(id);
      renderFrame();
      ensureLoopRunning();
    },
    triggerSomersault: (id) => {
      if (disposed) return;
      rig.triggerSomersault(id);
      renderFrame();
      ensureLoopRunning();
    },
    triggerParachute: (id) => {
      if (disposed) return false;
      const ok = rig.triggerParachute(id);
      renderFrame();
      ensureLoopRunning();
      return ok;
    },
    triggerEmotion: (emotion, id) => {
      if (disposed) return false;
      const ok = rig.triggerEmotion(emotion, id);
      if (ok) {
        renderFrame();
        ensureLoopRunning();
      }
      return ok;
    },
    triggerSkit: (kind) => {
      if (disposed) return false;
      const ok = rig.triggerSkit(kind);
      if (ok) {
        renderFrame();
        ensureLoopRunning();
      }
      return ok;
    },
    launchPaperPlane: (id) => {
      if (disposed) return false;
      const ok = rig.launchPaperPlane(id);
      renderFrame();
      ensureLoopRunning();
      return ok;
    },
    setDemoProp: (propName, duration, targetId) => {
      if (disposed) return false;
      const ok = rig.setDemoProp(propName, duration, targetId);
      renderFrame();
      ensureLoopRunning();
      return ok;
    },
    interactDecor: (px, py) => {
      if (disposed) return null;
      const hit = seasonalDecor.interactAt(px, py, getActiveSeasonalTheme());
      if (hit) {
        renderFrame();
        ensureLoopRunning();
      }
      return hit;
    },
    getDecorStyle,
    notifySessionEvent: (ev) => {
      if (disposed) return false;
      const ok = rig.notifySessionEvent(ev);
      if (ok) {
        renderFrame();
        ensureLoopRunning();
      }
      return ok;
    },
    getStats,
    getLayoutSnapshot: () => rig.getSnapshot(),
    dispose,
  };
}
