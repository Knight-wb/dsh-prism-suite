/**
 * Clean-room, MIT-licensed original pixel art, seasonal hats, and 2D particle VFX
 * module for the DSH Obsidian Prism custom edition pixel companion stage.
 *
 * Roster (4 unified, zero-outline chunky 3px sprites):
 *   - whale-chan  (DeepSeek-inspired royal-blue whale, smooth LEGLESS belly, 20x14 @ 3px)
 *   - coral-crab  (Boxy flat-topped terracotta crab, 16x11 @ 3px)
 *   - mini-whale  (Chibi matching blue whale, smooth LEGLESS belly, 13x10 @ 3px)
 *   - mini-crab   (Chibi matching terracotta crab, 10x8 @ 3px)
 *
 * Zero code, CSS, or pixel arrays are copied from RMvdesi/obsidian-prism (GPL-3.0).
 * Independent community project; not officially affiliated with DeepSeek or Anthropic.
 */

export const COMPANION_IDS = Object.freeze([
  'whale-chan',
  'coral-crab',
  'mini-whale',
  'mini-crab',
]);

export const COMPANION_META = Object.freeze({
  'whale-chan': Object.freeze({
    id: 'whale-chan',
    name: '星鲸',
    enName: 'DeepSeek Whale',
    role: 'main',
    pair: 'mini-whale',
    pixelScale: 3,
    width: 20,
    height: 14,
    defaultPalette: Object.freeze({
      b: '#4D6BFE', // DeepSeek royal blue body
      s: '#334ED6', // soft ventral shade
      l: '#7D96FF', // forehead highlight
      w: '#EEF4FF', // clean white-blue belly
      e: '#0F172A', // crisp dark eye
      c: '#3B56E6', // tucked pectoral fin
      t: '#67E8F9', // water spout shimmer
      a: '#E0F2FE', // sparkle droplet
    }),
  }),
  'coral-crab': Object.freeze({
    id: 'coral-crab',
    name: '珊瑚蟹',
    enName: 'Terracotta Crab',
    role: 'main',
    pair: 'mini-crab',
    pixelScale: 3,
    width: 16,
    height: 11,
    defaultPalette: Object.freeze({
      b: '#D97757', // warm terracotta body
      s: '#B85A3D', // subtle lower/leg shade
      l: '#E89275', // soft top rim highlight
      w: '#FDE8DF', // highlight glint
      e: '#141413', // crisp 1x2 vertical eye
      c: '#F0A48A', // subtle cheek tone
      t: '#E8A87C', // accent tip
      a: '#FDE68A', // sparkle tip
    }),
  }),
  'mini-whale': Object.freeze({
    id: 'mini-whale',
    name: '小星鲸',
    enName: 'Mini Whale',
    role: 'mini',
    parent: 'whale-chan',
    pixelScale: 3,
    width: 13,
    height: 10,
    defaultPalette: Object.freeze({
      b: '#4D6BFE',
      s: '#334ED6',
      l: '#7D96FF',
      w: '#EEF4FF',
      e: '#0F172A',
      c: '#3B56E6',
      t: '#67E8F9',
      a: '#E0F2FE',
    }),
  }),
  'mini-crab': Object.freeze({
    id: 'mini-crab',
    name: '小珊瑚蟹',
    enName: 'Mini Crab',
    role: 'mini',
    parent: 'coral-crab',
    pixelScale: 3,
    width: 10,
    height: 8,
    defaultPalette: Object.freeze({
      b: '#D97757',
      s: '#B85A3D',
      l: '#E89275',
      w: '#FDE8DF',
      e: '#141413',
      c: '#F0A48A',
      t: '#E8A87C',
      a: '#FDE68A',
    }),
  }),
});

/* -------------------------------------------------------------------------- */
/* Original chunky pixel sprite matrices ('.' = transparent)                  */
/* Whales have a smooth, continuous rounded belly — ZERO feet or legs!        */
/* -------------------------------------------------------------------------- */

const WHALE_IDLE_A = [
  '....................',
  '.bb...bb............',
  '.bbb.bbb...llllll...',
  '..bbbbb..llbbbbbbll.',
  '...bbb..lbbbbbbbbbb.',
  '...bbbbbbbbbbbbbbbbb',
  '....bbbbbbbbbbbebbbb',
  '....bbbbbbbbbbbwbbbb',
  '.....sbbbbbbbwwwwwb.',
  '......ssbbbccwwwwww.',
  '.......ssssccwwwws..',
  '.........sssssss....',
  '....................',
  '....................',
];

const WHALE_IDLE_B = [
  '....................',
  '....................',
  '..bb..bb...llllll...',
  '.bbb.bbb.llbbbbbbll.',
  '..bbbbb.lbbbbbbbbbb.',
  '...bbb.bbbbbbbbbbbbb',
  '...bbbbbbbbbbbbebbbb',
  '....bbbbbbbbbbbwbbbb',
  '.....sbbbbbbbwwwwwb.',
  '......ssbbbccwwwwww.',
  '.......ssssccwwwws..',
  '.........sssssss....',
  '....................',
  '....................',
];

const WHALE_BLINK = [
  '....................',
  '.bb...bb............',
  '.bbb.bbb...llllll...',
  '..bbbbb..llbbbbbbll.',
  '...bbb..lbbbbbbbbbb.',
  '...bbbbbbbbbbbbbbbbb',
  '....bbbbbbbbbbssbbbb',
  '....bbbbbbbbbbbwbbbb',
  '.....sbbbbbbbwwwwwb.',
  '......ssbbbccwwwwww.',
  '.......ssssccwwwws..',
  '.........sssssss....',
  '....................',
  '....................',
];

const WHALE_WALK_A = [
  '....................',
  'bb...bb.............',
  'bbb.bbb....llllll...',
  '.bbbbb...llbbbbbbll.',
  '..bbb...lbbbbbbbbbb.',
  '...bbbbbbbbbbbbbbbbb',
  '....bbbbbbbbbbbebbbb',
  '....bbbbbbbbbbbwbbbb',
  '.....sbbbbbbbwwwwwb.',
  '......ssbbbccwwwwww.',
  '.......ssssccwwwws..',
  '.........sssssss....',
  '....................',
  '....................',
];

const WHALE_WALK_B = [
  '....................',
  '..bb..bb............',
  '..bbbbbb...llllll...',
  '...bbbb..llbbbbbbll.',
  '...bbb..lbbbbbbbbbb.',
  '...bbbbbbbbbbbbbbbbb',
  '....bbbbbbbbbbbebbbb',
  '....bbbbbbbbbbbwbbbb',
  '.....sbbbbbbbwwwwwb.',
  '......ssbbbbcwwwwww.',
  '.......ssssccwwwws..',
  '..........ssssss....',
  '....................',
  '....................',
];

const WHALE_SPOUT = [
  '............t..t....',
  '.bb...bb...t.aa.t...',
  '.bbb.bbb...llllll...',
  '..bbbbb..llbbbbbbll.',
  '...bbb..lbbbbbbbbbb.',
  '...bbbbbbbbbbbbbbbbb',
  '....bbbbbbbbbbbebbbb',
  '....bbbbbbbbbbbebbbb',
  '.....sbbbbbbbwwwwwb.',
  '......ssbbbccwwwwww.',
  '.......ssssccwwwws..',
  '.........sssssss....',
  '....................',
  '....................',
];

const WHALE_FLY = [
  '............t..a....',
  '.bb..bb...alllllla..',
  '.bbbbbb..lbbbbbbbbll',
  '..bbb...lbbbbbbbbbbb',
  '...bbb.bbbbbbbbebbbb',
  '...bbbbbbbbbbbbbbbbb',
  '....sbbbbbbccwwwwwb.',
  '.....ssbbbbccwwwwww.',
  '......sssssswwwwws..',
  '........aa.sssss.aa.',
  '....................',
  '....................',
  '....................',
  '....................',
];

const WHALE_SLEEP = [
  '....................',
  '....................',
  '....................',
  '....................',
  '.bb...bb...llllll...',
  '.bbb.bbb.llbbbbbbll.',
  '..bbbbbb.bbbbbbbbbb.',
  '...bbbbbbbbbbbssbbbb',
  '....sbbbbbbccwwwwwb.',
  '.....ssbbbbccwwwwww.',
  '......sssssswwwwws..',
  '........ssssssss....',
  '....................',
  '....................',
];

const WHALE_DIZZY = [
  '....................',
  '.bb...bb............',
  '.bbb.bbb...llllll...',
  '..bbbbb..llbbbbbbll.',
  '...bbb..lbbbbbbbbbb.',
  '...bbbbbbbbbbbeabbbb',
  '....bbbbbbbbbbaebbbb',
  '....bbbbbbbbbbbwbbbb',
  '.....sbbbbbbbwwwwwb.',
  '......ssbbbccwwwwww.',
  '.......ssssccwwwws..',
  '.........sssssss....',
  '....................',
  '....................',
];

const CRAB_IDLE_A = [
  '................',
  '..bbbbbbbbbbbb..',
  '..bbebbbbbbebb..',
  '..bbebbbbbbebb..',
  '..bbbbbbbbbbbb..',
  'bbbbbbbbbbbbbbbb',
  'ssbbbbbbbbbbbbss',
  '..ssbbbbbbbbss..',
  '..ssssssssssss..',
  '...s.s....s.s...',
  '...s.s....s.s...',
];

const CRAB_IDLE_B = [
  '................',
  '................',
  '..bbbbbbbbbbbb..',
  '..bbebbbbbbebb..',
  '..bbebbbbbbebb..',
  '..bbbbbbbbbbbb..',
  'bbbbbbbbbbbbbbbb',
  'ssbbbbbbbbbbbbss',
  '..ssssssssssss..',
  '...s.s....s.s...',
  '................',
];

const CRAB_BLINK = [
  '................',
  '..bbbbbbbbbbbb..',
  '..bbbbbbbbbbbb..',
  '..bbssbbbbbssb..',
  '..bbbbbbbbbbbb..',
  'bbbbbbbbbbbbbbbb',
  'ssbbbbbbbbbbbbss',
  '..ssbbbbbbbbss..',
  '..ssssssssssss..',
  '...s.s....s.s...',
  '...s.s....s.s...',
];

const CRAB_WALK_A = [
  '................',
  '..bbbbbbbbbbbb..',
  '..bbebbbbbbebb..',
  '..bbebbbbbbebb..',
  '..bbbbbbbbbbbb..',
  'bbbbbbbbbbbbbbbb',
  'ssbbbbbbbbbbbbss',
  '..ssbbbbbbbbss..',
  '..ssssssssssss..',
  '..s..s....s..s..',
  '.s..s......s..s.',
];

const CRAB_WALK_B = [
  '................',
  '..bbbbbbbbbbbb..',
  '..bbebbbbbbebb..',
  '..bbebbbbbbebb..',
  '..bbbbbbbbbbbb..',
  'bbbbbbbbbbbbbbbb',
  'ssbbbbbbbbbbbbss',
  '..ssbbbbbbbbss..',
  '..ssssssssssss..',
  '....s.s..s.s....',
  '....s.s..s.s....',
];

const CRAB_WAVE = [
  '..............bb',
  '..bbbbbbbbbbbbbb',
  '..bbebbbbbbebbbb',
  '..bbebbbbbbebb..',
  '..bbbbbbbbbbbb..',
  'bbbbbbbbbbbbbb..',
  'ssbbbbbbbbbbss..',
  '..ssbbbbbbbbss..',
  '..ssssssssssss..',
  '...s.s....s.s...',
  '...s.s....s.s...',
];

const CRAB_SNIP = [
  'bb............bb',
  'bbbbbbbbbbbbbbbb',
  '..bbebbbbbbebb..',
  '..bbebbbbbbebb..',
  '..bbbbbbbbbbbb..',
  '..bbbbbbbbbbbb..',
  '..ssbbbbbbbbss..',
  '..ssssssssssss..',
  '...s.s....s.s...',
  '...s.s....s.s...',
  '................',
];

const CRAB_SLEEP = [
  '................',
  '................',
  '................',
  '..bbbbbbbbbbbb..',
  '..bbbbbbbbbbbb..',
  '..bbssbbbbbssb..',
  'bbbbbbbbbbbbbbbb',
  'ssbbbbbbbbbbbbss',
  '..ssssssssssss..',
  '...ss......ss...',
  '................',
];

const CRAB_DIZZY = [
  '...s.s....s.s...',
  '...s.s....s.s...',
  '..ssssssssssss..',
  '..ssbbbbbbbbss..',
  'ssbbbbbbbbbbbbss',
  'bbbbbbbbbbbbbbbb',
  '..bbbbbbbbbbbb..',
  '..bbeabbbbeabb..',
  '..bbaebbbbaebb..',
  '..bbbbbbbbbbbb..',
  '................',
];

const MINI_WHALE_IDLE_A = [
  '.............',
  'b..bb........',
  'bbbb..llll...',
  '.bb.llbbbbll.',
  '..bbbbbbbbbb.',
  '..bbbbbbbebb.',
  '...bbbbcwwww.',
  '....ssswwww..',
  '.....ssssss..',
  '.............',
];

const MINI_WHALE_IDLE_B = [
  '.............',
  '.............',
  'b..bb.llll...',
  'bbbbllbbbbll.',
  '.bb.bbbbbbbb.',
  '..bbbbbbbebb.',
  '...bbbbcwwww.',
  '....ssswwww..',
  '.....ssssss..',
  '.............',
];

const MINI_WHALE_BLINK = [
  '.............',
  'b..bb........',
  'bbbb..llll...',
  '.bb.llbbbbll.',
  '..bbbbbbbbbb.',
  '..bbbbbbssbb.',
  '...bbbbcwwww.',
  '....ssswwww..',
  '.....ssssss..',
  '.............',
];

const MINI_WHALE_SPOUT = [
  '.......t.t...',
  'b..bb..a.a...',
  'bbbb..llll...',
  '.bb.llbbbbll.',
  '..bbbbbbbbbb.',
  '..bbbbbbbebb.',
  '...bbbbcwwww.',
  '....ssswwww..',
  '.....ssssss..',
  '.............',
];

const MINI_WHALE_FLY = [
  '.......t.a...',
  '.bb..alllla..',
  '.bbb.bbbbbb..',
  '..bbbbbbbebb.',
  '...bbbbcwwww.',
  '....ssswwww..',
  '...a.ssssss..',
  '.............',
  '.............',
  '.............',
];

const MINI_WHALE_SLEEP = [
  '.............',
  '.............',
  '.............',
  'b..bb.llll...',
  'bbbbllbbbbll.',
  '..bbbbbbssbb.',
  '...bbbbcwwww.',
  '....ssswwww..',
  '.....ssssss..',
  '.............',
];

const MINI_CRAB_IDLE_A = [
  '..........',
  '.bbbbbbbb.',
  '.bbebbebb.',
  '.bbbbbbbb.',
  'bbbbbbbbbb',
  '.ssssssss.',
  '.s.s..s.s.',
  '..........',
];

const MINI_CRAB_IDLE_B = [
  '..........',
  '..........',
  '.bbbbbbbb.',
  '.bbebbebb.',
  'bbbbbbbbbb',
  '.ssssssss.',
  '..s.ss.s..',
  '..........',
];

const MINI_CRAB_BLINK = [
  '..........',
  '.bbbbbbbb.',
  '.bbsbbsbb.',
  '.bbbbbbbb.',
  'bbbbbbbbbb',
  '.ssssssss.',
  '.s.s..s.s.',
  '..........',
];

const MINI_CRAB_WALK = [
  '..........',
  '.bbbbbbbb.',
  '.bbebbebb.',
  '.bbbbbbbb.',
  'bbbbbbbbbb',
  '.ssssssss.',
  's..s..s..s',
  '..........',
];

const MINI_CRAB_WAVE = [
  '.........b',
  '.bbbbbbbbb',
  '.bbebbebb.',
  '.bbbbbbbb.',
  'bbbbbbbbb.',
  '.ssssssss.',
  '.s.s..s.s.',
  '..........',
];

const MINI_CRAB_SLEEP = [
  '..........',
  '..........',
  '.bbbbbbbb.',
  '.bbsbbsbb.',
  'bbbbbbbbbb',
  '.ssssssss.',
  '..........',
  '..........',
];

export const COMPANION_SPRITES = Object.freeze({
  'whale-chan': Object.freeze({
    ...COMPANION_META['whale-chan'],
    palette: COMPANION_META['whale-chan'].defaultPalette,
    frames: Object.freeze({
      idle: Object.freeze([WHALE_IDLE_A, WHALE_IDLE_B]),
      blink: Object.freeze([WHALE_BLINK]),
      walk: Object.freeze([WHALE_WALK_A, WHALE_WALK_B]),
      run: Object.freeze([WHALE_WALK_A, WHALE_FLY]),
      fly: Object.freeze([WHALE_FLY, WHALE_SPOUT]),
      spout: Object.freeze([WHALE_SPOUT, WHALE_IDLE_A]),
      wave: Object.freeze([WHALE_SPOUT, WHALE_IDLE_B]),
      sleep: Object.freeze([WHALE_SLEEP]),
      dizzy: Object.freeze([WHALE_DIZZY]),
      dance: Object.freeze([WHALE_SPOUT, WHALE_WALK_A, WHALE_FLY, WHALE_WALK_B]),
      drag: Object.freeze([WHALE_WALK_A, WHALE_DIZZY]),
    }),
  }),
  'coral-crab': Object.freeze({
    ...COMPANION_META['coral-crab'],
    palette: COMPANION_META['coral-crab'].defaultPalette,
    frames: Object.freeze({
      idle: Object.freeze([CRAB_IDLE_A, CRAB_IDLE_B]),
      blink: Object.freeze([CRAB_BLINK]),
      walk: Object.freeze([CRAB_WALK_A, CRAB_WALK_B]),
      run: Object.freeze([CRAB_WALK_A, CRAB_SNIP]),
      fly: Object.freeze([CRAB_SNIP, CRAB_WAVE]),
      snip: Object.freeze([CRAB_SNIP, CRAB_IDLE_A]),
      wave: Object.freeze([CRAB_WAVE, CRAB_IDLE_A]),
      sleep: Object.freeze([CRAB_SLEEP]),
      dizzy: Object.freeze([CRAB_DIZZY]),
      dance: Object.freeze([CRAB_WAVE, CRAB_WALK_A, CRAB_SNIP, CRAB_WALK_B]),
      drag: Object.freeze([CRAB_SNIP, CRAB_WALK_B]),
    }),
  }),
  'mini-whale': Object.freeze({
    ...COMPANION_META['mini-whale'],
    palette: COMPANION_META['mini-whale'].defaultPalette,
    frames: Object.freeze({
      idle: Object.freeze([MINI_WHALE_IDLE_A, MINI_WHALE_IDLE_B]),
      blink: Object.freeze([MINI_WHALE_BLINK]),
      walk: Object.freeze([MINI_WHALE_IDLE_A, MINI_WHALE_IDLE_B]),
      run: Object.freeze([MINI_WHALE_FLY, MINI_WHALE_SPOUT]),
      fly: Object.freeze([MINI_WHALE_FLY, MINI_WHALE_SPOUT]),
      spout: Object.freeze([MINI_WHALE_SPOUT, MINI_WHALE_IDLE_A]),
      wave: Object.freeze([MINI_WHALE_SPOUT, MINI_WHALE_IDLE_B]),
      sleep: Object.freeze([MINI_WHALE_SLEEP]),
      dizzy: Object.freeze([MINI_WHALE_FLY]),
      dance: Object.freeze([MINI_WHALE_FLY, MINI_WHALE_SPOUT, MINI_WHALE_IDLE_A, MINI_WHALE_IDLE_B]),
      drag: Object.freeze([MINI_WHALE_FLY, MINI_WHALE_IDLE_B]),
    }),
  }),
  'mini-crab': Object.freeze({
    ...COMPANION_META['mini-crab'],
    palette: COMPANION_META['mini-crab'].defaultPalette,
    frames: Object.freeze({
      idle: Object.freeze([MINI_CRAB_IDLE_A, MINI_CRAB_IDLE_B]),
      blink: Object.freeze([MINI_CRAB_BLINK]),
      walk: Object.freeze([MINI_CRAB_WALK, MINI_CRAB_IDLE_B]),
      run: Object.freeze([MINI_CRAB_WALK, MINI_CRAB_WAVE]),
      fly: Object.freeze([MINI_CRAB_WAVE, MINI_CRAB_WALK]),
      snip: Object.freeze([MINI_CRAB_WAVE, MINI_CRAB_IDLE_A]),
      wave: Object.freeze([MINI_CRAB_WAVE, MINI_CRAB_IDLE_A]),
      sleep: Object.freeze([MINI_CRAB_SLEEP]),
      dizzy: Object.freeze([MINI_CRAB_IDLE_B]),
      dance: Object.freeze([MINI_CRAB_WAVE, MINI_CRAB_WALK, MINI_CRAB_IDLE_A, MINI_CRAB_IDLE_B]),
      drag: Object.freeze([MINI_CRAB_WAVE, MINI_CRAB_WALK]),
    }),
  }),
});

/* -------------------------------------------------------------------------- */
/* Minimal symbolic quotes (zero clutter)                                     */
/* -------------------------------------------------------------------------- */

export const COMPANION_QUOTES = Object.freeze({
  'whale-chan': Object.freeze(['o° ✦', '≈ ≈', '♡', '✦']),
  'coral-crab': Object.freeze(['♪', '✦', '!', '♡']),
  'mini-whale': Object.freeze(['o°', '♡', '✦']),
  'mini-crab': Object.freeze(['✦', '♪', '♡']),
  flight: Object.freeze(['✦ ↑', '≈ ✦ ≈']),
  zoomies: Object.freeze(['>>> !', '⚡']),
  dizzy: Object.freeze(['@.@', '★ ★']),
  stack2: '×2',
  stack3: '×3',
  rainbow: '🌈',
  carnival: '✦ 🌈 ✦',
  nightOwl: Object.freeze(['zZ', '☾']),
  morning: Object.freeze(['☀', '✦']),
  sleep: 'zZ…',
  wake: '✦',
  typing: Object.freeze(['·', '✦']),
  tantrum: Object.freeze(['哼！', '气鼓鼓#', '不理你了']),
  shy: Object.freeze(['>_<', '别看我…', '害羞']),
  stretch: Object.freeze(['哈欠~', '伸懒腰']),
  shock: Object.freeze(['哇！', '？！', '吓死鱼']),
  smug: Object.freeze(['小意思', '哼哼✦']),
  tailPinch: Object.freeze(['哎呀我的尾！', '手滑啦']),
  bumpBoop: Object.freeze(['咚！', '好痛…贴贴']),
  miniChase: Object.freeze(['抓不到略略~', '别乱跑！']),
  tossCatch: Object.freeze(['飞高高！', '芜湖~']),
  gossip: Object.freeze(['悄悄说…', '真的假的', '吃瓜！', '笑死']),
});

export function getTimeGreetingPool(hour = new Date().getHours()) {
  if (hour >= 23 || hour < 5) return COMPANION_QUOTES.nightOwl;
  if (hour >= 5 && hour < 9) return COMPANION_QUOTES.morning;
  return null;
}

/* -------------------------------------------------------------------------- */
/* Palette tinting (preserves iconic DeepSeek blue & terracotta recognition)  */
/* -------------------------------------------------------------------------- */

const ACCENT_GLOWS = Object.freeze({
  default: '#4D6BFE',
  cobalt: '#38BDF8',
  iris: '#A78BFA',
  amber: '#F59E0B',
  mono: '#94A3B8',
});

export const RAINBOW_COLORS = Object.freeze([
  '#4D6BFE',
  '#38BDF8',
  '#A78BFA',
  '#F472B6',
  '#FBBF24',
  '#34D399',
]);

export function resolveCompanionPalette(id, accentId = 'default', isDark = true) {
  const meta = COMPANION_META[id];
  if (!meta) return {};
  const base = { ...meta.defaultPalette };
  if (id === 'whale-chan' || id === 'mini-whale') {
    base.e = isDark ? '#0F172A' : '#0B1220';
    if (accentId === 'cobalt') base.t = '#22D3EE';
    else if (accentId === 'iris') base.t = '#C4B5FD';
    else if (accentId === 'amber') base.t = '#FCD34D';
  } else {
    base.e = isDark ? '#141413' : '#1C1917';
  }
  return base;
}

export function getAccentGlowColor(accentId = 'default') {
  return ACCENT_GLOWS[accentId] ?? ACCENT_GLOWS.default;
}

/* -------------------------------------------------------------------------- */
/* Sprite, seasonal hat & 2D particle rendering helpers                       */
/* -------------------------------------------------------------------------- */

export function drawPixelMatrix(ctx, matrix, palette, pixelScale, xOffset = 0, yOffset = 0) {
  if (!ctx || !Array.isArray(matrix)) return;
  const s = Math.max(1, pixelScale);
  for (let row = 0; row < matrix.length; row += 1) {
    const line = matrix[row];
    for (let col = 0; col < line.length; col += 1) {
      const ch = line[col];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(Math.floor(xOffset + col * s), Math.floor(yOffset + row * s), Math.ceil(s), Math.ceil(s));
    }
  }
}

/**
 * Draw full seasonal outfit (hat + scarf / bowtie / lucky collar medallion)
 * in actor-local space (origin = bottom-center, facing = +1 right).
 */
export function drawSeasonalOutfit(ctx, actor, seasonalTheme, pixelScale, timeSec = 0) {
  if (!ctx || !seasonalTheme || seasonalTheme === 'off') return;
  if (typeof ctx.beginPath !== 'function' || typeof ctx.moveTo !== 'function' || typeof ctx.arc !== 'function' || typeof ctx.quadraticCurveTo !== 'function') return;
  const s = Math.max(2, pixelScale);
  const isWhale = actor.id.includes('whale');
  const isMini = actor.role === 'mini';
  const hatX = isWhale ? (isMini ? 3 : 6) : 0;
  const hatY = -actor.h + (isWhale ? (isMini ? s * 2.1 : s * 2.2) : s * 1.1);
  const sway = Math.sin(timeSec * 4 + actor.animPhase) * (isMini ? 0.9 : 1.3);

  ctx.save();
  ctx.translate(hatX, hatY);

  if (seasonalTheme === 'christmas') {
    const bw = isMini ? s * 4.4 : s * 6.0;
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-bw * 0.45, 0);
    ctx.lineTo(bw * 0.45, 0);
    ctx.quadraticCurveTo(bw * 0.1 + sway, -s * 2.8, -bw * 0.55 + sway, -s * 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-bw * 0.15, -s * 1.6, bw * 0.25, s * 0.7);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-bw * 0.5, -s * 0.45, bw, s * 0.95);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-bw * 0.58 + sway, -s * 2.0, s * 0.65, 0, Math.PI * 2);
    ctx.fill();
  } else if (seasonalTheme === 'newyear') {
    const cw = isMini ? s * 3.8 : s * 5.0;
    const ch = isMini ? s * 2.2 : s * 2.9;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(-cw * 0.5, 0);
    ctx.lineTo(-cw * 0.55, -ch);
    ctx.lineTo(-cw * 0.18, -ch * 0.45);
    ctx.lineTo(0, -ch * 1.15);
    ctx.lineTo(cw * 0.18, -ch * 0.45);
    ctx.lineTo(cw * 0.55, -ch);
    ctx.lineTo(cw * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(-cw * 0.45, -s * 0.45, cw * 0.9, s * 0.5);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(-s * 0.35, -ch * 0.62, s * 0.7, s * 0.7);
  } else if (seasonalTheme === 'spring') {
    const cw = isMini ? s * 4.2 : s * 5.6;
    const ch = isMini ? s * 1.9 : s * 2.4;
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(0, 0, cw * 0.48, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#FBBF24';
    ctx.fillRect(-cw * 0.5, -s * 0.45, cw, s * 0.7);
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(0, -ch, s * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = Math.max(1.2, s * 0.32);
    ctx.beginPath();
    ctx.moveTo(0, -ch);
    ctx.quadraticCurveTo(cw * 0.4 + sway, -ch * 0.6, cw * 0.52 + sway * 1.4, s * 0.6);
    ctx.stroke();
  }
  ctx.restore();

  // Neck / chest accessory (scarf, golden bowtie, or crimson lucky medallion)
  const neckY = -actor.h * (isWhale ? 0.32 : 0.30);
  const neckX = isWhale ? (isMini ? 3 : 6) : 0;
  ctx.save();
  ctx.translate(neckX, neckY);
  if (seasonalTheme === 'christmas') {
    // Cozy striped scarf + swaying tail
    const sw = isMini ? 14 : 20;
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-sw * 0.5, -1.8, sw, 3.8);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-sw * 0.25, -1.8, 3, 3.8);
    ctx.fillRect(sw * 0.15, -1.8, 3, 3.8);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(-sw * 0.48 + sway * 0.6, 2, 3.8, isMini ? 5 : 7);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(-sw * 0.48 + sway * 0.6, isMini ? 5.2 : 6.8, 3.8, 1.8);
  } else if (seasonalTheme === 'newyear') {
    // Sparkling golden party bowtie
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-6, -3);
    ctx.lineTo(-6, 3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(6, -3);
    ctx.lineTo(6, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, 0, 2.0, 0, Math.PI * 2);
    ctx.fill();
  } else if (seasonalTheme === 'spring') {
    // Red collar + golden lucky coin medallion (平安扣)
    const cw = isMini ? 14 : 20;
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(-cw * 0.45, -1.2, cw * 0.9, 2.4);
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(0, 2.8, isMini ? 2.6 : 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-0.9, 1.9, 1.8, 1.8);
  }
  ctx.restore();
}

export const drawSeasonalHat = drawSeasonalOutfit;

export function renderParticle(ctx, p) {
  if (!ctx || !p) return;
  const lifeRatio = Math.max(0, Math.min(1, p.life / p.maxLife));
  ctx.save();
  ctx.globalAlpha = lifeRatio * (p.alpha ?? 1);
  if (p.kind === 'bubble') {
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(p.x - p.size * 0.4, p.y - p.size * 0.45, 1.5, 1.5);
  } else if (p.kind === 'ring') {
    const r = p.size * (2.2 - lifeRatio * 1.2);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.8 * lifeRatio;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (p.kind === 'drop') {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
  } else if (p.kind === 'spark' || p.kind === 'confetti') {
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size * 0.65, -p.size * 0.4, p.size * 1.3, p.size * 0.8);
  } else if (p.kind === 'puff') {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1.2 - lifeRatio * 0.35), 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'glyph') {
    ctx.font = `700 ${Math.round(p.size)}px ui-monospace, SFMono-Regular, "Segoe UI Emoji", sans-serif`;
    ctx.fillStyle = p.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.glyph || '✦', p.x, p.y);
  } else if (p.kind === 'speedline') {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size * 2.4, 2);
  } else if (p.kind === 'pulsebar') {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size, p.y, p.size * 2, 2.5);
  }
  ctx.restore();
}
