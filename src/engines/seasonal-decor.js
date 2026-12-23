/**
 * Clean-room, MIT-licensed exquisite interactive seasonal decor renderer
 * for DSH Obsidian Prism.
 *
 * Supported optional themes:
 *   - 'off'       : clean default look
 *   - 'christmas' : pine tree + gift boxes (click shakes snow), snowman + candy cane
 *                   (click hops hat), top pine garland, undulating snowdrifts, 3-layer snow
 *   - 'newyear'   : 2027 countdown plaque (click launches fireworks), balloon trio
 *                   (click bounces & showers foil), starlight bunting, chrysanthemum fireworks
 *   - 'spring'    : silk palace lanterns with 福 medallion, plum branch + ingots & red packets
 *                   (click shakes petals), firecrackers (click crackles sparks), sky lanterns
 *   - 'auto'      : resolves automatically from calendar date (Christmas / New Year / Spring)
 *
 * Supported visual styles:
 *   - 'pixel'   : crisp chunky pixel-stepped silhouettes matching the pixel pets
 *   - 'painted' : smooth layered curves, multi-stop radial glows & soft bokeh
 *
 * Zero code copied from RMvdesi/obsidian-prism (GPL-3.0). 100% MIT original art.
 */

export const SEASONAL_THEME_IDS = Object.freeze([
  'auto',
  'off',
  'christmas',
  'newyear',
  'spring',
]);

export const DECOR_STYLE_IDS = Object.freeze([
  'pixel',
  'painted',
]);

// Lunar New Year (Spring Festival) dates for automatic detection (2026-2032)
const SPRING_FESTIVAL_DATES = [
  [2026, 2, 17],
  [2027, 2, 6],
  [2028, 1, 26],
  [2029, 2, 13],
  [2030, 2, 3],
  [2031, 1, 23],
  [2032, 2, 11],
];

const STYLE_PALETTES = Object.freeze({
  pixel: Object.freeze({
    snow: '#F8FAFC',
    snowShade: '#CBD5E1',
    pineDark: '#14532D',
    pineMid: '#15803D',
    pineLight: '#22C55E',
    trunk: '#78350F',
    red: '#DC2626',
    redBright: '#EF4444',
    gold: '#FBBF24',
    goldBright: '#FDE047',
    cream: '#FFFBEB',
    sky: '#38BDF8',
    pink: '#F472B6',
    violet: '#A78BFA',
    plum: '#FDA4AF',
    plumDark: '#9D174D',
    wood: '#6B4423',
    glowScale: 0.72,
  }),
  painted: Object.freeze({
    snow: '#FFFFFF',
    snowShade: '#DBEAFE',
    pineDark: '#0F4C2E',
    pineMid: '#167948',
    pineLight: '#2FB36D',
    trunk: '#6D3B1A',
    red: '#E11D48',
    redBright: '#FB7185',
    gold: '#F59E0B',
    goldBright: '#FEF08A',
    cream: '#FFFDF5',
    sky: '#38BDF8',
    pink: '#F472B6',
    violet: '#C084FC',
    plum: '#FECDD3',
    plumDark: '#881337',
    wood: '#5C3A21',
    glowScale: 1.0,
  }),
});

function normalizeDecorStyle(style) {
  const s = String(style || 'pixel').trim().toLowerCase();
  return s === 'painted' ? 'painted' : 'pixel';
}

function getPalette(style) {
  return STYLE_PALETTES[normalizeDecorStyle(style)];
}

export function resolveSeasonalTheme(setting = 'auto', now = new Date()) {
  const norm = String(setting || 'auto').trim().toLowerCase();
  if (norm === 'off' || norm === 'christmas' || norm === 'newyear' || norm === 'spring') {
    return norm;
  }
  const month = now.getMonth() + 1;
  const day = now.getDate();
  if (month === 12 && day >= 15 && day <= 28) return 'christmas';
  if ((month === 12 && day >= 29) || (month === 1 && day <= 5)) return 'newyear';

  const todayMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  for (const [y, m, d] of SPRING_FESTIVAL_DATES) {
    const festivalMs = Date.UTC(y, m - 1, d);
    const diffDays = (todayMs - festivalMs) / 86400000;
    if (diffDays >= -6 && diffDays <= 10) return 'spring';
  }
  return 'off';
}

export function getDecorLayoutTier(width) {
  if (width >= 520) return { tier: 'wide', scale: 1.0 };
  if (width >= 340) return { tier: 'medium', scale: 0.72 };
  return { tier: 'narrow', scale: 0 };
}

export function getInteractiveZones(width, floorY, activeTheme = 'off', opts = {}) {
  if (!activeTheme || activeTheme === 'off') return [];
  const { scale } = getDecorLayoutTier(width);
  if (scale <= 0) return [];
  const hideLeft = Boolean(opts?.hideLeftCorner);
  const wL = Math.round(68 * scale);
  const wR = Math.round(68 * scale);
  const zones = [];
  if (activeTheme === 'christmas') {
    if (!hideLeft) zones.push({ id: 'tree', x: 4, y: floorY - Math.round(76 * scale), w: wL, h: Math.round(78 * scale), label: '圣诞树' });
    zones.push({ id: 'snowman', x: width - wR - 6, y: floorY - Math.round(62 * scale), w: wR, h: Math.round(64 * scale), label: '雪人' });
  } else if (activeTheme === 'newyear') {
    if (!hideLeft) zones.push({ id: 'clock', x: 6, y: floorY - Math.round(58 * scale), w: wL, h: Math.round(58 * scale), label: '倒计时牌' });
    zones.push({ id: 'balloons', x: width - wR - 4, y: floorY - Math.round(82 * scale), w: Math.round(64 * scale), h: Math.round(82 * scale), label: '气球' });
  } else if (activeTheme === 'spring') {
    if (!hideLeft) zones.push({ id: 'lantern-left', x: 6, y: floorY - Math.round(38 * scale), w: Math.round(52 * scale), h: Math.round(38 * scale), label: '元宝与小宫灯' });
    zones.push({ id: 'firecracker', x: width - Math.round(68 * scale) - 4, y: Math.max(4, floorY - Math.round(88 * scale)), w: Math.round(68 * scale), h: Math.round(88 * scale), label: '鞭炮与宫灯' });
  }
  return zones;
}

function hasPathApi(ctx) {
  return Boolean(
    ctx &&
      typeof ctx.beginPath === 'function' &&
      typeof ctx.moveTo === 'function' &&
      typeof ctx.arc === 'function',
  );
}

function safeEllipse(ctx, x, y, rx, ry, rot = 0) {
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  } else {
    ctx.arc(x, y, (rx + ry) * 0.5, 0, Math.PI * 2);
  }
}

function safeQuad(ctx, cx, cy, x, y) {
  if (typeof ctx.quadraticCurveTo === 'function') {
    ctx.quadraticCurveTo(cx, cy, x, y);
  } else {
    ctx.lineTo(x, y);
  }
}

function safeRadial(ctx, x0, y0, r0, x1, y1, r1, stops) {
  if (typeof ctx.createRadialGradient !== 'function') return null;
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (const [pos, col] of stops) g.addColorStop(pos, col);
  return g;
}

function safeLinear(ctx, x0, y0, x1, y1, stops) {
  if (typeof ctx.createLinearGradient !== 'function') return null;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [pos, col] of stops) g.addColorStop(pos, col);
  return g;
}

function safeScale(ctx, sx, sy) {
  if (typeof ctx.scale === 'function') ctx.scale(sx, sy);
}

export function createSeasonalDecorState(opts = {}) {
  const rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
  let width = Math.max(200, Number(opts.width) || 640);
  let height = Math.max(100, Number(opts.height) || 136);
  let time = 0;
  let fireworkCooldown = 0.7;
  let skyLanternCooldown = 4.2;

  const flakes = Array.from({ length: 50 }, (_, i) => {
    const layer = i < 22 ? 0 : i < 40 ? 1 : 2;
    return {
      x: rng() * width,
      y: rng() * height,
      layer,
      size: layer === 0 ? 1.4 + rng() * 1.0 : layer === 1 ? 2.4 + rng() * 1.5 : 4.2 + rng() * 2.0,
      speedY: layer === 0 ? 13 + rng() * 9 : layer === 1 ? 24 + rng() * 14 : 38 + rng() * 16,
      phase: rng() * Math.PI * 2,
      swayAmp: layer === 0 ? 10 : layer === 1 ? 20 : 28,
      alpha: layer === 0 ? 0.36 + rng() * 0.2 : layer === 1 ? 0.65 + rng() * 0.25 : 0.4 + rng() * 0.24,
      crystal: layer === 1 && i % 2 === 0,
    };
  });

  const confetti = Array.from({ length: 34 }, () => ({
    x: rng() * width,
    y: rng() * height,
    w: 3.6 + rng() * 3.0,
    h: 2.0 + rng() * 2.0,
    vy: 18 + rng() * 22,
    vx: (rng() - 0.5) * 16,
    phase: rng() * Math.PI * 2,
    flipSpeed: 2.6 + rng() * 3.8,
    color: ['#FDE68A', '#FBBF24', '#F472B6', '#38BDF8', '#E9D5FF'][Math.floor(rng() * 5)],
  }));

  const petals = Array.from({ length: 30 }, () => ({
    x: rng() * width,
    y: rng() * height,
    size: 2.8 + rng() * 2.6,
    vx: 14 + rng() * 18,
    vy: 15 + rng() * 16,
    phase: rng() * Math.PI * 2,
    rot: rng() * Math.PI * 2,
    vrot: (rng() - 0.5) * 1.9,
    isGold: rng() < 0.25,
  }));

  const fireworks = [];
  const skyLanterns = [];
  const burstParticles = [];
  const footPuffs = [];

  // Interactive reaction timers
  const fx = {
    treeShake: 0,
    snowmanHop: 0,
    clockGlow: 0,
    balloonBounce: 0,
    lanternSwing: 0,
    plumShake: 0,
    firecrackerTimer: 0,
    firecrackerSparkCd: 0,
  };

  function spawnBurst(x, y, count, optsBurst = {}) {
    const colors = optsBurst.colors || ['#FFFFFF', '#E0F2FE'];
    const kind = optsBurst.kind || 'dot';
    const spdMin = optsBurst.spdMin ?? 25;
    const spdMax = optsBurst.spdMax ?? 85;
    const gravity = optsBurst.gravity ?? 120;
    const lifeBase = optsBurst.life ?? 0.65;
    for (let i = 0; i < count; i += 1) {
      if (burstParticles.length >= 160) burstParticles.shift();
      const ang = optsBurst.angleMin !== undefined
        ? optsBurst.angleMin + rng() * ((optsBurst.angleMax ?? Math.PI * 2) - optsBurst.angleMin)
        : rng() * Math.PI * 2;
      const spd = spdMin + rng() * (spdMax - spdMin);
      burstParticles.push({
        x: x + (rng() - 0.5) * (optsBurst.spreadX || 6),
        y: y + (rng() - 0.5) * (optsBurst.spreadY || 6),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        gravity,
        life: lifeBase * (0.7 + rng() * 0.6),
        maxLife: lifeBase * 1.3,
        size: (optsBurst.size || 2.6) * (0.75 + rng() * 0.5),
        color: colors[i % colors.length],
        rot: rng() * Math.PI * 2,
        vrot: (rng() - 0.5) * 8,
        kind,
      });
    }
  }

  function emitFootPuff(x, y, activeTheme = 'off', dir = 1) {
    if (!activeTheme || activeTheme === 'off') return;
    if (footPuffs.length >= 48) footPuffs.shift();
    const color =
      activeTheme === 'christmas'
        ? '#E0F2FE'
        : activeTheme === 'newyear'
          ? '#FDE68A'
          : '#FDA4AF';
    footPuffs.push({
      x,
      y: y - 2,
      vx: -dir * (18 + rng() * 24),
      vy: -(24 + rng() * 26),
      gravity: activeTheme === 'christmas' ? 88 : 65,
      life: 0.45 + rng() * 0.25,
      maxLife: 0.7,
      size: activeTheme === 'spring' ? 2.6 : 2.2,
      color,
      shape: activeTheme === 'spring' ? 'petal' : 'dot',
    });
  }

  function spawnFirework(cx = null, cy = null) {
    const x = cx !== null ? cx : 76 + rng() * Math.max(80, width - 152);
    const y = cy !== null ? cy : 22 + rng() * Math.max(36, height * 0.40);
    const paletteSet = [
      ['#FDE68A', '#FBBF24', '#FFFBEB'],
      ['#F9A8D4', '#F472B6', '#FDE68A'],
      ['#7DD3FC', '#C4B5FD', '#FFFFFF'],
    ];
    const colors = paletteSet[Math.floor(rng() * paletteSet.length)];
    const outerCount = 18;
    const innerCount = 8;
    const isWillow = rng() < 0.35;
    const sparks = [];
    for (let idx = 0; idx < outerCount; idx += 1) {
      const ang = (Math.PI * 2 * idx) / outerCount + (rng() - 0.5) * 0.16;
      const spd = (isWillow ? 40 : 48) + rng() * 32;
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: (isWillow ? 1.15 : 0.85) + rng() * 0.45,
        maxLife: isWillow ? 1.6 : 1.3,
        color: colors[idx % colors.length],
        size: 1.7 + rng() * 1.1,
      });
    }
    for (let idx = 0; idx < innerCount; idx += 1) {
      const ang = (Math.PI * 2 * idx) / innerCount + 0.2;
      const spd = 18 + rng() * 14;
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.72 + rng() * 0.28,
        maxLife: 1.0,
        color: colors[2],
        size: 1.4 + rng() * 0.8,
      });
    }
    fireworks.push({ x, y, age: 0, maxAge: isWillow ? 1.6 : 1.3, isWillow, sparks });
  }

  function spawnSkyLantern() {
    if (skyLanterns.length >= 2) return;
    skyLanterns.push({
      x: 90 + rng() * Math.max(80, width - 180),
      y: height + 10,
      vy: -(12 + rng() * 7),
      phase: rng() * Math.PI * 2,
      size: 6 + rng() * 2.5,
      alpha: 0.86,
    });
  }

  function interactAt(px, py, activeTheme = 'off') {
    const floorY = height - 8;
    const zones = getInteractiveZones(width, floorY, activeTheme);
    for (const z of zones) {
      if (px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        if (z.id === 'tree') {
          fx.treeShake = 1.0;
          spawnBurst(36, floorY - 38, 22, {
            colors: ['#FFFFFF', '#E0F2FE', '#FDE047'],
            spdMin: 18,
            spdMax: 68,
            gravity: 110,
            spreadX: 28,
            spreadY: 26,
            size: 2.5,
            kind: 'dot',
          });
          return 'tree';
        }
        if (z.id === 'snowman') {
          fx.snowmanHop = 1.0;
          spawnBurst(width - 38, floorY - 46, 16, {
            colors: ['#FFFFFF', '#BAE6FD', '#E0F2FE'],
            angleMin: Math.PI * 1.15,
            angleMax: Math.PI * 1.85,
            spdMin: 30,
            spdMax: 78,
            gravity: 95,
            size: 2.4,
            kind: 'dot',
          });
          return 'snowman';
        }
        if (z.id === 'clock') {
          fx.clockGlow = 1.0;
          spawnFirework(Math.min(width - 90, 120 + rng() * 90), 34 + rng() * 24);
          spawnFirework(Math.max(100, width * 0.55 + (rng() - 0.5) * 90), 28 + rng() * 22);
          spawnBurst(40, floorY - 26, 14, {
            colors: ['#FDE047', '#FBBF24', '#FFFBEB'],
            spdMin: 25,
            spdMax: 75,
            gravity: 60,
            size: 2.3,
            kind: 'spark',
          });
          return 'clock';
        }
        if (z.id === 'balloons') {
          fx.balloonBounce = 1.0;
          spawnBurst(width - 42, floorY - 44, 20, {
            colors: ['#FDE047', '#F472B6', '#38BDF8', '#C084FC'],
            spdMin: 36,
            spdMax: 95,
            gravity: 140,
            spreadX: 20,
            spreadY: 20,
            size: 3.1,
            kind: 'foil',
          });
          return 'balloons';
        }
        if (z.id === 'lantern-left') {
          fx.lanternSwing = 0.8;
          fx.plumShake = 0.9;
          spawnBurst(42, 34, 18, {
            colors: ['#FDA4AF', '#FECDD3', '#FDE047'],
            spdMin: 18,
            spdMax: 60,
            gravity: 52,
            spreadX: 30,
            spreadY: 18,
            size: 3.0,
            kind: 'petal',
          });
          return 'lantern-left';
        }
        if (z.id === 'firecracker') {
          fx.firecrackerTimer = 1.35;
          fx.firecrackerSparkCd = 0;
          fx.lanternSwing = Math.max(fx.lanternSwing, 0.55);
          spawnBurst(width - 36, 52, 24, {
            colors: ['#FDE047', '#F97316', '#EF4444', '#FEF08A'],
            spdMin: 40,
            spdMax: 115,
            gravity: 180,
            spreadX: 16,
            spreadY: 28,
            size: 2.8,
            kind: 'spark',
          });
          return 'firecracker';
        }
      }
    }
    return null;
  }

  function resize(w, h) {
    width = Math.max(200, Number(w) || width);
    height = Math.max(100, Number(h) || height);
    for (const f of flakes) {
      if (f.x > width) f.x = rng() * width;
      if (f.y > height) f.y = rng() * height;
    }
    for (const c of confetti) {
      if (c.x > width) c.x = rng() * width;
      if (c.y > height) c.y = rng() * height;
    }
    for (const p of petals) {
      if (p.x > width) p.x = rng() * width;
      if (p.y > height) p.y = rng() * height;
    }
  }

  function step(dt, activeTheme = 'off', reducedMotion = false) {
    if (!activeTheme || activeTheme === 'off') return;
    const stepDt = reducedMotion ? dt * 0.15 : dt;
    time += stepDt;

    // Decay interactive timers
    fx.treeShake = Math.max(0, fx.treeShake - dt * 1.45);
    fx.snowmanHop = Math.max(0, fx.snowmanHop - dt * 1.6);
    fx.clockGlow = Math.max(0, fx.clockGlow - dt * 1.1);
    fx.balloonBounce = Math.max(0, fx.balloonBounce - dt * 1.25);
    fx.lanternSwing = Math.max(0, fx.lanternSwing - dt * 0.72);
    fx.plumShake = Math.max(0, fx.plumShake - dt * 1.4);

    if (fx.firecrackerTimer > 0) {
      fx.firecrackerTimer = Math.max(0, fx.firecrackerTimer - dt);
      fx.firecrackerSparkCd -= dt;
      if (fx.firecrackerSparkCd <= 0 && !reducedMotion) {
        fx.firecrackerSparkCd = 0.08;
        spawnBurst(width - 48, 36 + (1 - fx.firecrackerTimer / 1.35) * 44, 6, {
          colors: ['#FDE047', '#FB923C', '#EF4444'],
          spdMin: 30,
          spdMax: 90,
          gravity: 170,
          size: 2.3,
          kind: 'spark',
          life: 0.45,
        });
      }
    }

    if (activeTheme === 'christmas') {
      for (const f of flakes) {
        f.y += f.speedY * stepDt;
        f.x += Math.sin(time * (0.7 + f.layer * 0.2) + f.phase) * f.swayAmp * stepDt;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = rng() * width;
        }
        if (f.x < -10) f.x = width + 8;
        else if (f.x > width + 10) f.x = -8;
      }
    } else if (activeTheme === 'newyear') {
      for (const c of confetti) {
        c.y += c.vy * stepDt;
        c.x += (c.vx + Math.sin(time * 1.2 + c.phase) * 14) * stepDt;
        c.phase += c.flipSpeed * stepDt;
        if (c.y > height + 8) {
          c.y = -8;
          c.x = rng() * width;
        }
        if (c.x < -10) c.x = width + 8;
        else if (c.x > width + 10) c.x = -8;
      }
      if (!reducedMotion) {
        fireworkCooldown -= dt;
        if (fireworkCooldown <= 0 && fireworks.length < 3) {
          spawnFirework();
          fireworkCooldown = 1.45 + rng() * 1.4;
        }
      }
      for (let i = fireworks.length - 1; i >= 0; i -= 1) {
        const fw = fireworks[i];
        fw.age += dt;
        const drag = fw.isWillow ? 0.36 : 0.26;
        const grav = fw.isWillow ? 52 : 34;
        for (const sp of fw.sparks) {
          sp.px = sp.x;
          sp.py = sp.y;
          sp.life -= dt;
          sp.vx *= Math.pow(drag, dt);
          sp.vy = sp.vy * Math.pow(drag, dt) + grav * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
        }
        if (fw.age >= fw.maxAge) fireworks.splice(i, 1);
      }
    } else if (activeTheme === 'spring') {
      for (const p of petals) {
        p.x += (p.vx + Math.sin(time * 0.9 + p.phase) * 10) * stepDt;
        p.y += (p.vy + Math.cos(time * 1.3 + p.phase) * 6) * stepDt;
        p.rot += p.vrot * stepDt;
        if (p.y > height + 10 || p.x > width + 14) {
          if (rng() < 0.5) {
            p.x = rng() * width;
            p.y = -10;
          } else {
            p.x = -10;
            p.y = rng() * height * 0.7;
          }
        }
      }
      if (!reducedMotion) {
        skyLanternCooldown -= dt;
        if (skyLanternCooldown <= 0) {
          spawnSkyLantern();
          skyLanternCooldown = 7.0 + rng() * 5.0;
        }
      }
      for (let i = skyLanterns.length - 1; i >= 0; i -= 1) {
        const l = skyLanterns[i];
        l.y += l.vy * dt;
        l.x += Math.sin(time * 0.9 + l.phase) * 8 * dt;
        if (l.y < -28) skyLanterns.splice(i, 1);
      }
    }

    // Update burst particles
    for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
      const p = burstParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    // Update foot puffs
    for (let i = footPuffs.length - 1; i >= 0; i -= 1) {
      const p = footPuffs[i];
      p.life -= dt;
      if (p.life <= 0) {
        footPuffs.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  return {
    get time() {
      return time;
    },
    fx,
    flakes,
    confetti,
    petals,
    fireworks,
    skyLanterns,
    burstParticles,
    footPuffs,
    resize,
    step,
    interactAt,
    emitFootPuff,
    spawnFirework,
    spawnSkyLantern,
    getInteractiveZones: (theme) => getInteractiveZones(width, height - 8, theme),
  };
}

/* -------------------------------------------------------------------------- */
/* Christmas Hero Set-Pieces                                                  */
/* -------------------------------------------------------------------------- */

function drawChristmasTree(ctx, x, floorY, time, shake, style, pal) {
  ctx.save();
  const sway = shake > 0 ? Math.sin(time * 38) * 0.09 * shake : Math.sin(time * 1.1) * 0.01;
  ctx.translate(x, floorY);
  ctx.rotate(sway);

  if (style === 'pixel') {
    const px = 3;
    // Trunk
    ctx.fillStyle = pal.trunk;
    ctx.fillRect(-px, -px * 3, px * 2, px * 3);
    // Stepped pixel evergreen tiers
    const rows = [
      { y: -px * 4, hw: 7, c: pal.pineDark },
      { y: -px * 5, hw: 6, c: pal.pineDark },
      { y: -px * 6, hw: 5, c: pal.pineMid },
      { y: -px * 7, hw: 6, c: pal.pineDark },
      { y: -px * 8, hw: 5, c: pal.pineMid },
      { y: -px * 9, hw: 4, c: pal.pineMid },
      { y: -px * 10, hw: 3, c: pal.pineLight },
      { y: -px * 11, hw: 4, c: pal.pineMid },
      { y: -px * 12, hw: 3, c: pal.pineLight },
      { y: -px * 13, hw: 2, c: pal.pineLight },
      { y: -px * 14, hw: 1, c: pal.pineLight },
    ];
    for (const r of rows) {
      ctx.fillStyle = r.c;
      ctx.fillRect(-r.hw * px, r.y, r.hw * 2 * px, px);
    }
    // Snow caps
    ctx.fillStyle = pal.snow;
    ctx.fillRect(-6 * px, -px * 4, 2 * px, Math.ceil(px * 0.6));
    ctx.fillRect(4 * px, -px * 4, 2 * px, Math.ceil(px * 0.6));
    ctx.fillRect(-4 * px, -px * 8, 2 * px, Math.ceil(px * 0.6));
    ctx.fillRect(2 * px, -px * 8, 2 * px, Math.ceil(px * 0.6));
    ctx.fillRect(-2 * px, -px * 12, px, Math.ceil(px * 0.6));
    // Blinking pixel ornaments
    const orbs = [
      [-3, -5, pal.redBright],
      [2, -6, pal.goldBright],
      [-2, -9, pal.sky],
      [2, -10, pal.pink],
      [0, -12, pal.goldBright],
    ];
    orbs.forEach(([ox, oy, c], i) => {
      const tw = 0.55 + 0.45 * Math.sin(time * 3.8 + i * 1.4);
      ctx.globalAlpha = tw;
      ctx.fillStyle = c;
      ctx.fillRect(ox * px, oy * px, px, px);
    });
    ctx.globalAlpha = 1;
    // Pixel star topper
    ctx.fillStyle = pal.goldBright;
    ctx.fillRect(-px, -px * 16, px * 2, px);
    ctx.fillRect(-px * 0.4, -px * 17, px * 0.8, px * 3);
    // Tiny gift boxes at base
    ctx.fillStyle = pal.red;
    ctx.fillRect(-px * 7, -px * 3, px * 3, px * 3);
    ctx.fillStyle = pal.goldBright;
    ctx.fillRect(-px * 5.8, -px * 3, Math.max(1.2, px * 0.6), px * 3);
    ctx.fillStyle = pal.sky;
    ctx.fillRect(px * 4, -px * 2.5, px * 3, px * 2.5);
    ctx.fillStyle = pal.cream;
    ctx.fillRect(px * 5.2, -px * 2.5, Math.max(1.2, px * 0.6), px * 2.5);
  } else {
    // Painted smooth layered pine tree
    const glow = safeRadial(ctx, 0, -34, 2, 0, -34, 42, [
      [0, 'rgba(253, 224, 71, 0.24)'],
      [0.6, 'rgba(34, 197, 94, 0.12)'],
      [1, 'rgba(0,0,0,0)'],
    ]);
    if (glow) {
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -34, 42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = pal.trunk;
    ctx.fillRect(-4, -9, 8, 10);
    const tiers = [
      { y: -8, hw: 24, h: 22, c: pal.pineDark },
      { y: -22, hw: 19, h: 20, c: pal.pineMid },
      { y: -35, hw: 14, h: 18, c: pal.pineLight },
    ];
    for (const tr of tiers) {
      ctx.fillStyle = tr.c;
      ctx.beginPath();
      ctx.moveTo(0, tr.y - tr.h);
      safeQuad(ctx, tr.hw * 0.55, tr.y - tr.h * 0.35, tr.hw, tr.y);
      safeQuad(ctx, 0, tr.y + 4, -tr.hw, tr.y);
      safeQuad(ctx, -tr.hw * 0.55, tr.y - tr.h * 0.35, 0, tr.y - tr.h);
      ctx.closePath();
      ctx.fill();
      // Soft snow scallop
      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.beginPath();
      safeEllipse(ctx, -tr.hw * 0.45, tr.y - 1.5, tr.hw * 0.32, 2.2);
      ctx.fill();
      ctx.beginPath();
      safeEllipse(ctx, tr.hw * 0.45, tr.y - 1.5, tr.hw * 0.28, 2.0);
      ctx.fill();
    }
    // Golden ribbon garland
    ctx.strokeStyle = pal.goldBright;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    safeQuad(ctx, 0, -9, 13, -18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, -28);
    safeQuad(ctx, 0, -24, 9, -31);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Glossy ornaments
    const orbs = [
      [-9, -12, pal.redBright],
      [8, -14, pal.goldBright],
      [-5, -24, pal.sky],
      [6, -26, pal.pink],
      [-3, -38, pal.goldBright],
      [3, -40, pal.redBright],
    ];
    orbs.forEach(([ox, oy, c], i) => {
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(time * 3.4 + i * 1.2);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(ox, oy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ox - 1.2, oy - 1.3, 1.2, 1.2);
    });
    ctx.globalAlpha = 1;
    // Glowing 5-point star topper
    ctx.save();
    ctx.translate(0, -56);
    ctx.fillStyle = pal.goldBright;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI * 0.5 + (Math.PI * i) / 5;
      const r = i % 2 === 0 ? 6 : 2.6;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Gift boxes
    ctx.fillStyle = pal.red;
    ctx.fillRect(-20, -10, 10, 10);
    ctx.fillStyle = pal.goldBright;
    ctx.fillRect(-16, -10, 2, 10);
    ctx.fillRect(-20, -6, 10, 2);
    ctx.fillStyle = pal.sky;
    ctx.fillRect(11, -8, 9, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(14.5, -8, 2, 8);
  }
  ctx.restore();
}

function drawSnowman(ctx, x, floorY, time, hop, style, pal) {
  ctx.save();
  const bodyJump = hop > 0 ? Math.sin(hop * Math.PI) * 5 : 0;
  const hatJump = hop > 0 ? Math.sin(hop * Math.PI) * 14 : 0;
  ctx.translate(x, floorY - bodyJump);

  if (style === 'pixel') {
    const px = 3;
    // Lower body
    ctx.fillStyle = pal.snow;
    ctx.fillRect(-4 * px, -5 * px, 8 * px, 5 * px);
    ctx.fillStyle = pal.snowShade;
    ctx.fillRect(-3 * px, -px, 6 * px, px);
    // Upper head
    ctx.fillStyle = pal.snow;
    ctx.fillRect(-3 * px, -10 * px, 6 * px, 5 * px);
    // Red scarf
    ctx.fillStyle = pal.red;
    ctx.fillRect(-3 * px, -5.6 * px, 6 * px, px);
    ctx.fillRect(px, -4.6 * px, px, 2 * px);
    // Eyes & carrot nose
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-1.5 * px, -8.5 * px, px * 0.8, px * 0.8);
    ctx.fillRect(0.8 * px, -8.5 * px, px * 0.8, px * 0.8);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(0, -7.4 * px, 2.2 * px, px * 0.7);
    // Buttons
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-0.3 * px, -3.8 * px, px * 0.6, px * 0.6);
    ctx.fillRect(-0.3 * px, -2.2 * px, px * 0.6, px * 0.6);
    // Top hat
    ctx.save();
    ctx.translate(0, -hatJump);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-4 * px, -10.8 * px, 8 * px, px);
    ctx.fillRect(-2.5 * px, -13.6 * px, 5 * px, 2.8 * px);
    ctx.fillStyle = pal.red;
    ctx.fillRect(-2.5 * px, -11.4 * px, 5 * px, px * 0.7);
    ctx.restore();
    // Candy cane right side
    ctx.fillStyle = pal.cream;
    ctx.fillRect(5 * px, -5 * px, px, 5 * px);
    ctx.fillRect(4.5 * px, -6 * px, 2 * px, px);
    ctx.fillStyle = pal.redBright;
    ctx.fillRect(5 * px, -4 * px, px, px);
    ctx.fillRect(5 * px, -2 * px, px, px);
  } else {
    // Painted snowman
    // Twig arms
    ctx.strokeStyle = pal.wood;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-11, -18);
    ctx.lineTo(-22, -26);
    ctx.moveTo(11, -18);
    ctx.lineTo(22, -24);
    ctx.stroke();
    // Lower ball
    ctx.fillStyle = pal.snow;
    ctx.beginPath();
    safeEllipse(ctx, 0, -11, 13, 11.5);
    ctx.fill();
    // Soft shade arc
    ctx.fillStyle = pal.snowShade;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    safeEllipse(ctx, 2, -6, 9, 4.5);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Head
    ctx.fillStyle = pal.snow;
    ctx.beginPath();
    ctx.arc(0, -28, 9.5, 0, Math.PI * 2);
    ctx.fill();
    // Scarf
    ctx.fillStyle = pal.red;
    ctx.fillRect(-10, -21, 20, 4.2);
    ctx.fillRect(4, -18, 4.2, 9);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(4, -14, 4.2, 1.8);
    // Eyes & carrot nose
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-3.5, -30, 1.3, 0, Math.PI * 2);
    ctx.arc(3.5, -30, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(9, -26);
    ctx.lineTo(0, -25);
    ctx.closePath();
    ctx.fill();
    // Hopping top hat
    ctx.save();
    ctx.translate(0, -hatJump);
    ctx.rotate(Math.sin(time * 1.4) * 0.04 + (hop > 0 ? Math.sin(hop * Math.PI) * 0.25 : 0));
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-11, -37, 22, 3);
    ctx.fillRect(-7, -48, 14, 11);
    ctx.fillStyle = pal.red;
    ctx.fillRect(-7, -40, 14, 2.5);
    ctx.restore();
    // Candy cane
    ctx.strokeStyle = pal.cream;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(19, 0);
    ctx.lineTo(19, -15);
    ctx.arc(22.5, -15, 3.5, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = pal.redBright;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(17.5, -4);
    ctx.lineTo(20.5, -6);
    ctx.moveTo(17.5, -10);
    ctx.lineTo(20.5, -12);
    ctx.stroke();
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* New Year Hero Set-Pieces                                                   */
/* -------------------------------------------------------------------------- */

function drawCountdownClock(ctx, x, floorY, time, glowAmt, style, pal) {
  ctx.save();
  ctx.translate(x, floorY);
  const pulse = 0.72 + 0.28 * Math.sin(time * 3.2) + glowAmt * 0.55;
  if (style === 'painted' || glowAmt > 0.05) {
    const g = safeRadial(ctx, 0, -24, 4, 0, -24, 38, [
      [0, `rgba(253, 224, 71, ${(0.28 * pulse * pal.glowScale).toFixed(2)})`],
      [1, 'rgba(0,0,0,0)'],
    ]);
    if (g) {
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -24, 38, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Stand base
  ctx.fillStyle = pal.gold;
  ctx.fillRect(-16, -4, 32, 4);
  ctx.fillRect(-3, -12, 6, 8);
  // Plaque frame
  ctx.fillStyle = '#1E1B4B';
  ctx.fillRect(-26, -42, 52, 30);
  ctx.strokeStyle = glowAmt > 0.1 ? pal.goldBright : pal.gold;
  ctx.lineWidth = style === 'pixel' ? 3 : 2;
  ctx.strokeRect(-26, -42, 52, 30);
  // Inner subtle highlight corner ticks
  ctx.fillStyle = pal.goldBright;
  ctx.fillRect(-23, -39, 3, 3);
  ctx.fillRect(20, -39, 3, 3);
  ctx.fillRect(-23, -18, 3, 3);
  ctx.fillRect(20, -18, 3, 3);
  // Crisp numeric text '2027'
  ctx.font = style === 'pixel'
    ? '700 13px ui-monospace, SFMono-Regular, monospace'
    : '700 14px Georgia, "Times New Roman", serif';
  ctx.fillStyle = pal.goldBright;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2027', 0, -27);
  // Twinkling crown star above plaque
  ctx.globalAlpha = Math.min(1, pulse);
  ctx.fillStyle = pal.goldBright;
  ctx.beginPath();
  ctx.arc(0, -49, style === 'pixel' ? 3 : 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBalloonTrio(ctx, x, floorY, time, bounce, style, pal) {
  ctx.save();
  ctx.translate(x, floorY);
  const defs = [
    { ox: -14, h: 48, rx: 9, ry: 11, c: pal.gold, ph: 0 },
    { ox: 12, h: 44, rx: 8.5, ry: 10.5, c: pal.violet, ph: 1.7 },
    { ox: -1, h: 60, rx: 10, ry: 12.5, c: pal.sky, ph: 3.1 },
  ];
  for (const b of defs) {
    const bob = Math.sin(time * 2.1 + b.ph) * 3.5 + (bounce > 0 ? Math.sin(bounce * Math.PI * 2) * 10 * bounce : 0);
    const by = -b.h - bob;
    // Curling string
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    safeQuad(ctx, b.ox * 0.4 + Math.sin(time * 2 + b.ph) * 4, by * 0.5, b.ox, by + b.ry);
    ctx.stroke();
    // Balloon body
    if (style === 'pixel') {
      ctx.fillStyle = b.c;
      ctx.fillRect(b.ox - 7, by - 9, 14, 18);
      ctx.fillRect(b.ox - 5, by - 11, 10, 22);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(b.ox - 4, by - 7, 3, 5);
    } else {
      ctx.fillStyle = b.c;
      ctx.beginPath();
      safeEllipse(ctx, b.ox, by, b.rx, b.ry);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      safeEllipse(ctx, b.ox - b.rx * 0.35, by - b.ry * 0.32, 2.5, 4.2, -0.4);
      ctx.fill();
    }
    // Knot
    ctx.fillStyle = b.c;
    ctx.fillRect(b.ox - 1.5, by + b.ry - 0.5, 3, 2.5);
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Spring Festival Hero Set-Pieces                                            */
/* -------------------------------------------------------------------------- */

function drawSilkLantern(ctx, x, topY, time, phase, swingBoost, style, pal) {
  // Calm, gentle breeze sway — no frantic shaking
  const clampedBoost = Math.min(1, Math.max(0, swingBoost));
  const sway = Math.sin(time * (0.72 + clampedBoost * 0.45) + phase) * (0.032 + clampedBoost * 0.065);
  ctx.save();
  ctx.translate(x, topY);
  ctx.rotate(sway);

  // Suspension cord
  ctx.strokeStyle = pal.gold;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 11);
  ctx.stroke();

  {
    const halo = safeRadial(ctx, 0, 26, 2, 0, 26, 30, [
      [0, `rgba(248, 113, 113, ${(0.38 * pal.glowScale).toFixed(2)})`],
      [0.55, `rgba(251, 191, 36, ${(0.16 * pal.glowScale).toFixed(2)})`],
      [1, 'rgba(0,0,0,0)'],
    ]);
    if (halo) {
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 26, 30, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (style === 'pixel') {
    // Chunky pixel lantern
    ctx.fillStyle = pal.gold;
    ctx.fillRect(-6, 11, 12, 3);
    ctx.fillRect(-6, 38, 12, 3);
    ctx.fillStyle = pal.red;
    ctx.fillRect(-10, 14, 20, 24);
    ctx.fillRect(-13, 17, 26, 18);
    ctx.fillStyle = pal.redBright;
    ctx.fillRect(-7, 17, 14, 18);
    // Gold diamond center medallion
    ctx.fillStyle = pal.goldBright;
    ctx.fillRect(-4, 22, 8, 8);
    ctx.fillStyle = pal.red;
    ctx.fillRect(-2, 24, 4, 4);
  } else {
    ctx.fillStyle = pal.red;
    ctx.beginPath();
    safeEllipse(ctx, 0, 26, 13.5, 13);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    safeEllipse(ctx, 0, 26, 8, 10);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Ribs
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    safeEllipse(ctx, 0, 26, 6, 12.6);
    ctx.stroke();
    // Caps
    ctx.fillStyle = pal.gold;
    ctx.fillRect(-6.5, 12, 13, 3);
    ctx.fillRect(-6.5, 37, 13, 3);
    // 福 medallion
    ctx.font = '700 10px "Songti SC", "SimSun", Georgia, serif';
    ctx.fillStyle = pal.goldBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('福', 0, 26.5);
  }
  // Gentle flowing tassel
  const tSway = Math.sin(time * 1.15 + phase + 0.6) * (1.2 + clampedBoost * 1.8);
  ctx.strokeStyle = pal.goldBright;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 41);
  safeQuad(ctx, tSway, 48, tSway * 1.4, 56);
  ctx.stroke();
  ctx.fillStyle = pal.redBright;
  ctx.beginPath();
  ctx.arc(tSway * 1.4, 57, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlumBranchAndIngots(ctx, x, floorY, time, shake, style, pal) {
  ctx.save();
  // Blossoming winter plum branch reaching gently from top-left
  ctx.save();
  ctx.translate(0, 12);
  ctx.rotate(shake > 0 ? Math.sin(time * 32) * 0.045 * shake : 0);
  ctx.strokeStyle = pal.wood;
  ctx.lineWidth = style === 'pixel' ? 3 : 2.5;
  ctx.beginPath();
  ctx.moveTo(-2, 4);
  safeQuad(ctx, 34, 16, 76, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, 13);
  safeQuad(ctx, 48, 22, 62, 26);
  ctx.stroke();
  const blossoms = [
    [16, 9, 4],
    [38, 13, 4.5],
    [56, 12, 4],
    [70, 9, 3.6],
    [52, 23, 3.8],
  ];
  for (const [bx, by, br] of blossoms) {
    ctx.fillStyle = pal.plum;
    if (style === 'pixel') {
      ctx.fillRect(bx - br, by - 1.5, br * 2, 3);
      ctx.fillRect(bx - 1.5, by - br, 3, br * 2);
    } else {
      for (let i = 0; i < 5; i += 1) {
        const a = (Math.PI * 2 * i) / 5;
        ctx.beginPath();
        ctx.arc(bx + Math.cos(a) * br * 0.55, by + Math.sin(a) * br * 0.55, br * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = pal.goldBright;
    ctx.fillRect(bx - 1, by - 1, 2, 2);
  }
  ctx.restore();

  // Mini golden ingots (元宝) + red packet (红包) sitting neatly at bottom-left
  ctx.translate(x, floorY);
  // Red packet
  ctx.fillStyle = pal.red;
  ctx.fillRect(10, -14, 10, 14);
  ctx.fillStyle = pal.gold;
  ctx.fillRect(10, -9, 10, 2);
  ctx.fillStyle = pal.goldBright;
  ctx.fillRect(14, -9.5, 2, 3);
  // Golden ingot
  ctx.fillStyle = pal.gold;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(-16, -6);
  ctx.lineTo(-8, -6);
  ctx.lineTo(-6, -10);
  ctx.lineTo(-2, -10);
  ctx.lineTo(0, -6);
  ctx.lineTo(8, -6);
  ctx.lineTo(4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.goldBright;
  ctx.fillRect(-7, -9, 6, 3);
  ctx.restore();
}

function drawFirecrackerString(ctx, x, topY, time, crackleTimer, style, pal) {
  ctx.save();
  const jitter = crackleTimer > 0 ? Math.sin(time * 55) * 2.2 : Math.sin(time * 1.9) * 1.2;
  ctx.translate(x + jitter, topY);
  // Gold hanging ring
  ctx.strokeStyle = pal.goldBright;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 6, 4, 0, Math.PI * 2);
  ctx.stroke();
  // Vertical fuse rope
  ctx.strokeStyle = pal.gold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(0, 64);
  ctx.stroke();
  // Alternating red firecracker tubes
  const count = crackleTimer > 0 ? Math.max(2, Math.ceil((crackleTimer / 1.35) * 6)) : 6;
  for (let i = 0; i < 6; i += 1) {
    if (crackleTimer > 0 && i >= count) break;
    const cy = 16 + i * 7.5;
    const side = i % 2 === 0 ? -1 : 1;
    ctx.save();
    ctx.translate(0, cy);
    ctx.rotate(side * 0.42);
    ctx.fillStyle = i % 2 === 0 ? pal.red : pal.redBright;
    ctx.fillRect(side > 0 ? 1 : -11, -2.5, 10, 5);
    ctx.fillStyle = pal.goldBright;
    ctx.fillRect(side > 0 ? 8 : -11, -2.5, 2.2, 5);
    ctx.restore();
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Back & Front Layer Renderers                                               */
/* -------------------------------------------------------------------------- */

export function renderSeasonalDecorBack(
  ctx,
  state,
  width,
  height,
  floorY,
  activeTheme,
  isDark = true,
  decorStyle = 'pixel',
  opts = {},
) {
  if (!ctx || !state || !activeTheme || activeTheme === 'off') return;
  if (!hasPathApi(ctx)) return;
  const t = state.time;
  const style = normalizeDecorStyle(decorStyle);
  const pal = getPalette(style);
  const hideLeftCorner = Boolean(opts?.hideLeftCorner);
  // Keep opts.avoidZones accepted for API compatibility; do NOT hide corner props
  // or cut destination-out strips into fxCanvas because floating foreign pets
  // (e.g. dsh-pet at z-index: 40) always paint cleanly above this z-index: 24 canvas.

  // True elliptical feathered glow wash fading smoothly to 0 strictly inside bounds (zero hard box edges)
  function drawFeatheredWash(rgb) {
    const rx = Math.max(110, width * 0.48);
    const ry = Math.max(56, height * 0.86);
    ctx.save();
    ctx.translate(width * 0.5, floorY);
    safeScale(ctx, 1, ry / rx);
    const rad = safeRadial(
      ctx,
      0,
      0,
      Math.max(12, rx * 0.08),
      0,
      0,
      rx,
      [
        [0, `rgba(${rgb}, ${isDark ? 0.14 : 0.09})`],
        [0.42, `rgba(${rgb}, ${isDark ? 0.065 : 0.04})`],
        [0.74, `rgba(${rgb}, ${isDark ? 0.018 : 0.012})`],
        [1, 'rgba(0, 0, 0, 0)'],
      ],
    );
    if (rad) {
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const { scale: decorScale } = getDecorLayoutTier(width);

  ctx.save();
  if (activeTheme === 'christmas') {
    drawFeatheredWash(isDark ? '186, 230, 253' : '56, 189, 248');

    // Soft rounded snowdrift bank hugging the composer card's top border and rounded corners
    const driftPeak = isDark ? 'rgba(241, 245, 249, 0.90)' : 'rgba(224, 242, 254, 0.92)';
    const driftMid = isDark ? 'rgba(203, 213, 225, 0.68)' : 'rgba(186, 230, 253, 0.72)';
    const driftFill = safeLinear(ctx, 0, floorY, width, floorY, [
      [0, 'rgba(241, 245, 249, 0)'],
      [0.06, driftMid],
      [0.14, driftPeak],
      [0.86, driftPeak],
      [0.94, driftMid],
      [1, 'rgba(241, 245, 249, 0)'],
    ]);
    ctx.fillStyle = driftFill || driftPeak;
    ctx.beginPath();
    const cornerR = 14;
    ctx.moveTo(0, floorY + 7);
    ctx.lineTo(0, floorY + 3);
    const stepX = style === 'pixel' ? 12 : 14;
    for (let x = cornerR; x <= width - cornerR; x += stepX) {
      const edgeT = Math.min(1, Math.min(x, width - x) / 36);
      const bump = 3.2 + Math.sin(x * 0.028 + 0.5) * 2.1 + Math.cos(x * 0.068) * 1.2;
      const y = floorY - bump * (0.35 + edgeT * 0.65);
      if (style === 'pixel') {
        ctx.lineTo(x, Math.round(y));
        ctx.lineTo(Math.min(width - cornerR, x + stepX), Math.round(y));
      } else {
        safeQuad(ctx, x - stepX * 0.5, y - 0.6, x, y);
      }
    }
    ctx.lineTo(width, floorY + 3);
    ctx.lineTo(width, floorY + 7);
    safeQuad(ctx, width * 0.5, floorY + 4, 0, floorY + 7);
    ctx.closePath();
    ctx.fill();

    // Responsive corner pine tree + snowman (left tree hidden on hero page only)
    if (decorScale > 0) {
      const leftX = 36 * decorScale + 4;
      if (!hideLeftCorner) {
        ctx.save();
        ctx.translate(leftX, floorY - 2);
        safeScale(ctx, decorScale, decorScale);
        drawChristmasTree(ctx, 0, 0, t, state.fx?.treeShake || 0, style, pal);
        ctx.restore();
      }

      const rightX = width - (38 * decorScale + 6);
      ctx.save();
      ctx.translate(rightX, floorY - 2);
      safeScale(ctx, decorScale, decorScale);
      drawSnowman(ctx, 0, 0, t, state.fx?.snowmanHop || 0, style, pal);
      ctx.restore();
    }
  } else if (activeTheme === 'newyear') {
    drawFeatheredWash(isDark ? '251, 191, 36' : '245, 158, 11');

    // Fireworks blooms with comet trails (open sky, zero hanging curtain!)
    for (const fw of state.fireworks) {
      for (const sp of fw.sparks) {
        if (sp.life <= 0) continue;
        const a = Math.max(0, Math.min(1, sp.life / sp.maxLife));
        ctx.save();
        ctx.globalAlpha = a * 0.92;
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = style === 'painted' ? 1.5 : 1.0;
        ctx.beginPath();
        ctx.moveTo(sp.px ?? sp.x, sp.py ?? sp.y);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();
        ctx.fillStyle = sp.color;
        if (style === 'pixel') {
          ctx.fillRect(sp.x - 1.5, sp.y - 1.5, 3, 3);
        } else {
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * (0.5 + a * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    if (decorScale > 0) {
      const leftX = 40 * decorScale + 6;
      if (!hideLeftCorner) {
        ctx.save();
        ctx.translate(leftX, floorY - 2);
        safeScale(ctx, decorScale, decorScale);
        drawCountdownClock(ctx, 0, 0, t, state.fx?.clockGlow || 0, style, pal);
        ctx.restore();
      }

      const rightX = width - (38 * decorScale + 4);
      ctx.save();
      ctx.translate(rightX, floorY - 2);
      safeScale(ctx, decorScale, decorScale);
      drawBalloonTrio(ctx, 0, 0, t, state.fx?.balloonBounce || 0, style, pal);
      ctx.restore();
    }
  } else if (activeTheme === 'spring') {
    drawFeatheredWash(isDark ? '239, 68, 68' : '220, 38, 38');

    // Rising sky lanterns (孔明灯)
    for (const l of state.skyLanterns || []) {
      ctx.save();
      ctx.globalAlpha = l.alpha * 0.9;
      const glow = safeRadial(ctx, l.x, l.y, 1, l.x, l.y, l.size * 2.4, [
        [0, 'rgba(253, 224, 71, 0.42)'],
        [1, 'rgba(0,0,0,0)'],
      ]);
      if (glow) {
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.size * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(l.x - l.size * 0.65, l.y - l.size * 0.85, l.size * 1.3, l.size * 1.5);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(l.x - l.size * 0.35, l.y - l.size * 0.4, l.size * 0.7, l.size * 0.85);
      ctx.restore();
    }

    // Feathered red-gold silk trim along composer top edge
    const trim = safeLinear(ctx, 0, floorY, width, floorY, [
      [0, 'rgba(220, 38, 38, 0)'],
      [0.14, pal.red],
      [0.5, pal.gold],
      [0.86, pal.red],
      [1, 'rgba(220, 38, 38, 0)'],
    ]);
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = trim || pal.red;
    ctx.fillRect(0, floorY - 1, width, 2.2);
    ctx.fillStyle = pal.goldBright;
    for (let kx = 58; kx < width - 58; kx += 76) {
      ctx.fillRect(kx - 2, floorY - 2, 4, 4);
    }
    ctx.globalAlpha = 1;

    if (decorScale > 0) {
      const swingBoost = state.fx?.lanternSwing || 0;
      // Low ground-anchored Spring decor: NEVER hangs up into the message Copy/Like action bar!
      if (!hideLeftCorner) {
        ctx.save();
        ctx.translate(0, floorY - 2);
        safeScale(ctx, decorScale, decorScale);
        // Cute compact tabletop mini-lantern + gold ingot + red packet (total height <= 34px)
        ctx.fillStyle = pal.gold;
        ctx.fillRect(10, -14, 10, 14);
        ctx.fillStyle = pal.red;
        ctx.fillRect(10, -14, 10, 14);
        ctx.fillStyle = pal.gold;
        ctx.fillRect(10, -9, 10, 2);
        ctx.fillStyle = pal.goldBright;
        ctx.fillRect(14, -9.5, 2, 3);
        ctx.fillStyle = pal.gold;
        ctx.beginPath();
        ctx.moveTo(25, 0);
        ctx.lineTo(22, -6);
        ctx.lineTo(29, -6);
        ctx.lineTo(31, -10);
        ctx.lineTo(35, -10);
        ctx.lineTo(37, -6);
        ctx.lineTo(44, -6);
        ctx.lineTo(41, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = pal.goldBright;
        ctx.fillRect(30, -9, 6, 3);
        // Low sitting red lantern on tiny gold stand
        ctx.fillStyle = pal.gold;
        ctx.fillRect(17, -18, 2, 5);
        ctx.fillStyle = pal.red;
        ctx.beginPath();
        safeEllipse(ctx, 18, -26, 9, 7.5);
        ctx.fill();
        ctx.fillStyle = pal.goldBright;
        ctx.fillRect(15, -28, 6, 4);
        ctx.restore();
      }

      const rightTopY = Math.max(8, (floorY - 82 * decorScale) / decorScale);
      ctx.save();
      ctx.translate(width, 0);
      safeScale(ctx, decorScale, decorScale);
      drawSilkLantern(ctx, -24, rightTopY, t, 1.9, swingBoost, style, pal);
      drawFirecrackerString(ctx, -50, rightTopY + 6, t, state.fx?.firecrackerTimer || 0, style, pal);
      ctx.restore();
    }
  }
  ctx.restore();
}

export function renderSeasonalDecorFront(
  ctx,
  state,
  activeTheme,
  isDark = true,
  decorStyle = 'pixel',
  bounds = null,
) {
  if (!ctx || !state || !activeTheme || activeTheme === 'off') return;
  if (!hasPathApi(ctx)) return;
  const t = state.time;
  const style = normalizeDecorStyle(decorStyle);
  const pal = getPalette(style);

  const edgeFade = (px, py) => {
    if (!bounds || !bounds.width || !bounds.height) return 1;
    const fx = Math.min(1, Math.max(0, Math.min(px, bounds.width - px) / 36));
    const topF = Math.min(1, Math.max(0, py / 28));
    const botF = Math.min(1, Math.max(0, (bounds.floorY + 4 - py) / 14));
    return fx * topF * botF;
  };

  ctx.save();
  if (activeTheme === 'christmas') {
    for (const f of state.flakes) {
      const tw = 0.78 + 0.22 * Math.sin(t * 2.4 + f.phase);
      const ef = edgeFade(f.x, f.y);
      if (ef <= 0.02) continue;
      ctx.globalAlpha = f.alpha * tw * ef * (isDark ? 1 : 0.85);
      ctx.fillStyle = isDark ? (f.layer === 2 ? '#E0F2FE' : '#F8FAFC') : '#93C5FD';
      if (style === 'pixel') {
        const s = Math.max(2, Math.round(f.size));
        ctx.fillRect(Math.round(f.x), Math.round(f.y), s, s);
        if (f.crystal) {
          ctx.fillRect(Math.round(f.x - 2), Math.round(f.y + s * 0.35), s + 4, 1);
          ctx.fillRect(Math.round(f.x + s * 0.35), Math.round(f.y - 2), 1, s + 4);
        }
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();
        if (f.crystal && style === 'painted') {
          ctx.strokeStyle = ctx.fillStyle;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(f.x - f.size * 1.4, f.y);
          ctx.lineTo(f.x + f.size * 1.4, f.y);
          ctx.moveTo(f.x, f.y - f.size * 1.4);
          ctx.lineTo(f.x, f.y + f.size * 1.4);
          ctx.stroke();
        }
      }
    }
  } else if (activeTheme === 'newyear') {
    for (const c of state.confetti) {
      const ef = edgeFade(c.x, c.y);
      if (ef <= 0.02) continue;
      const flip = Math.cos(c.phase);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(Math.sin(c.phase * 0.5) * 0.5);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.88 * ef;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5 * Math.abs(flip), c.w, Math.max(1, c.h * Math.abs(flip)));
      ctx.restore();
    }
  } else if (activeTheme === 'spring') {
    for (const p of state.petals) {
      const ef = edgeFade(p.x, p.y);
      if (ef <= 0.02) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = 0.88 * ef;
      if (p.isGold) {
        ctx.fillStyle = pal.goldBright;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.7, 0);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size * 0.7, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = pal.plum;
        ctx.beginPath();
        safeEllipse(ctx, 0, 0, p.size, p.size * 0.58);
        ctx.fill();
        ctx.fillStyle = pal.goldBright;
        ctx.fillRect(-0.8, -0.8, 1.6, 1.6);
      }
      ctx.restore();
    }
  }

  // Render interactive burst particles & snow/petal foot puffs
  for (const p of state.burstParticles || []) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    if (p.kind === 'foil' || p.kind === 'spark') {
      ctx.fillRect(-p.size * 0.7, -p.size * 0.4, p.size * 1.4, p.size * 0.8);
    } else if (p.kind === 'petal') {
      ctx.beginPath();
      safeEllipse(ctx, 0, 0, p.size, p.size * 0.55);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (0.6 + a * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  for (const fp of state.footPuffs || []) {
    const a = Math.max(0, Math.min(1, fp.life / fp.maxLife));
    ctx.save();
    ctx.globalAlpha = a * 0.85;
    ctx.fillStyle = fp.color;
    ctx.beginPath();
    ctx.arc(fp.x, fp.y, fp.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
