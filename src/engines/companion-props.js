/**
 * Clean-room, MIT-licensed situational action props renderer for DSH Obsidian Prism.
 *
 * Props included (trimmed per design review):
 *   - parachute   : billowing rectangular/curved cloth chute (方巾降落伞) that flutters
 *                   on gentle high drops & cross-composer landings; skins adapt per season
 *   - jetpack     : sleek compact dash thruster shown smoothly during 3-stage dash
 *   - mug         : steaming coffee (cocoa / champagne flute / tea by season) during thinking / rate-limit
 *   - shades      : cool sunglasses during long-reply / carnival
 *   - sleepPillow : cozy cloud pillow during sleep
 *   - wand        : starlight wand during session-new / session-end
 *   - glowstick   : waving light stick during dance / conga / rainbow
 *   - alertSign   : brief '!' sign during session-abort
 *
 * Zero code copied from RMvdesi/obsidian-prism (GPL-3.0). 100% MIT original art.
 */

export const PROP_IDS = Object.freeze([
  'parachute',
  'jetpack',
  'mug',
  'shades',
  'sleepPillow',
  'wand',
  'glowstick',
  'alertSign',
]);

function hasCanvasPaths(ctx) {
  return Boolean(
    ctx &&
      typeof ctx.beginPath === 'function' &&
      typeof ctx.moveTo === 'function' &&
      typeof ctx.arc === 'function',
  );
}

function safeQuad(ctx, cx, cy, x, y) {
  if (typeof ctx.quadraticCurveTo === 'function') ctx.quadraticCurveTo(cx, cy, x, y);
  else ctx.lineTo(x, y);
}

function safeEllipse(ctx, x, y, rx, ry, rot = 0) {
  if (typeof ctx.ellipse === 'function') ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  else ctx.arc(x, y, (rx + ry) * 0.5, 0, Math.PI * 2);
}

function safeScale(ctx, sx, sy) {
  if (typeof ctx.scale === 'function') ctx.scale(sx, sy);
}

function getParachuteColors(isWhale, season) {
  if (season === 'christmas') {
    return { c1: '#DC2626', c2: '#F8FAFC', shade: '#991B1B', trim: '#FDE047', pack: '#B91C1C', strap: '#F8FAFC' };
  }
  if (season === 'newyear') {
    return { c1: '#F59E0B', c2: '#FEF3C7', shade: '#B45309', trim: '#A78BFA', pack: '#78350F', strap: '#FDE047' };
  }
  if (season === 'spring') {
    return { c1: '#DC2626', c2: '#FBBF24', shade: '#991B1B', trim: '#FEF08A', pack: '#991B1B', strap: '#FBBF24' };
  }
  if (isWhale) {
    return { c1: '#4D6BFE', c2: '#EEF4FF', shade: '#2D46C7', trim: '#67E8F9', pack: '#334155', strap: '#94A3B8' };
  }
  return { c1: '#D97757', c2: '#FDF6EE', shade: '#B85A3D', trim: '#FDE68A', pack: '#475569', strap: '#CBD5E1' };
}

/**
 * Crab cloth glider: two raised claws grip the LEFT and RIGHT lower edges
 * of a wide billowing cloth sheet directly overhead (zero long strings!).
 */
function drawCrabClothGlider(ctx, actor, season, timeSec, open) {
  const isMini = actor.role === 'mini';
  const pal = getParachuteColors(false, season);
  const halfW = (isMini ? 22 : 30) * open;
  const gripY = -actor.h - (isMini ? 1 : 2);
  const billowH = (isMini ? 18 : 25) * open;
  const flutter = Math.sin(timeSec * 4.8 + actor.animPhase) * 1.4;
  const tilt = Math.sin(timeSec * 2.4 + actor.animPhase) * 0.05;

  ctx.save();
  ctx.rotate(tilt);

  // Subtle raised pincer grips pinching the two bottom corners of the cloth
  const gripX = halfW * 0.84;
  ctx.fillStyle = pal.c1 === '#D97757' ? '#D97757' : '#D97757';
  ctx.fillRect(-gripX - 3, gripY - 2, 6, 7);
  ctx.fillRect(gripX - 3, gripY - 2, 6, 7);

  // Wide billowing cloth arched right over the crab's head (held at both corners!)
  ctx.beginPath();
  ctx.moveTo(-gripX, gripY + flutter * 0.25);
  ctx.bezierCurveTo
    ? ctx.bezierCurveTo(
        -halfW * 1.02,
        gripY - billowH * 0.88,
        halfW * 1.02,
        gripY - billowH * 0.88,
        gripX,
        gripY - flutter * 0.25,
      )
    : safeQuad(ctx, 0, gripY - billowH * 1.15, gripX, gripY - flutter * 0.25);
  safeQuad(ctx, 0, gripY - billowH * 0.28, -gripX, gripY + flutter * 0.25);
  ctx.closePath();
  ctx.fillStyle = pal.c2;
  ctx.fill();

  // Accent panel stripe running across the cloth center for crisp parachute silhouette
  ctx.beginPath();
  ctx.moveTo(-halfW * 0.34, gripY - billowH * 0.20);
  safeQuad(ctx, 0, gripY - billowH * 0.72, halfW * 0.34, gripY - billowH * 0.20);
  safeQuad(ctx, 0, gripY - billowH * 0.32, -halfW * 0.34, gripY - billowH * 0.20);
  ctx.closePath();
  ctx.fillStyle = pal.c1;
  ctx.fill();

  // Soft fold edge rim
  ctx.strokeStyle = pal.c1;
  ctx.lineWidth = isMini ? 1.5 : 2.0;
  ctx.beginPath();
  ctx.moveTo(-gripX, gripY + flutter * 0.25);
  ctx.bezierCurveTo
    ? ctx.bezierCurveTo(
        -halfW * 1.02,
        gripY - billowH * 0.88,
        halfW * 1.02,
        gripY - billowH * 0.88,
        gripX,
        gripY - flutter * 0.25,
      )
    : safeQuad(ctx, 0, gripY - billowH * 1.15, gripX, gripY - flutter * 0.25);
  ctx.stroke();

  // Seasonal tiny badge sewn at peak
  if (season === 'christmas' || season === 'newyear' || season === 'spring') {
    ctx.fillStyle = pal.trim;
    ctx.beginPath();
    ctx.arc(0, gripY - billowH * 0.50, isMini ? 2.1 : 2.7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Whale dorsal backpack parachute: compact parachute pack strapped snugly on the
 * whale's back with 4 clean suspension lines leading to a multi-panel curved canopy.
 */
function drawWhaleBackpackParachute(ctx, actor, season, timeSec, open) {
  const isMini = actor.role === 'mini';
  const pal = getParachuteColors(true, season);
  const packW = isMini ? 10 : 14;
  const packH = isMini ? 7 : 9;
  const packX = isMini ? -2 : -3;
  const packY = -actor.h + (isMini ? 7 : 10);

  // Harness strap curving snugly around the whale's torso
  ctx.save();
  ctx.strokeStyle = pal.strap;
  ctx.lineWidth = isMini ? 1.5 : 2.0;
  ctx.beginPath();
  ctx.moveTo(packX, packY + packH * 0.4);
  safeQuad(ctx, packX + (isMini ? 4 : 6), -actor.h * 0.24, packX + (isMini ? 2 : 3), -actor.h * 0.08);
  ctx.stroke();

  // Cute dorsal parachute pack
  ctx.fillStyle = pal.pack;
  ctx.fillRect(packX - packW * 0.5, packY - packH * 0.4, packW, packH);
  ctx.fillStyle = pal.c1;
  ctx.fillRect(packX - packW * 0.36, packY - packH * 0.2, packW * 0.72, packH * 0.42);
  ctx.fillStyle = pal.trim;
  ctx.fillRect(packX - 1.5, packY - 1, 3, 2.2);

  // Canopy anchored directly to the dorsal backpack
  const canopyR = (isMini ? 21 : 29) * open;
  const canopyY = packY - (isMini ? 27 : 38);
  const sway = Math.sin(timeSec * 2.6 + actor.animPhase) * 0.07;

  ctx.translate(packX, packY - packH * 0.35);
  ctx.rotate(sway);
  const relY = canopyY - (packY - packH * 0.35);

  // 4 suspension cords rising from the pack top to canopy skirt
  ctx.strokeStyle = season === 'spring' ? 'rgba(253, 224, 71, 0.78)' : 'rgba(226, 232, 244, 0.78)';
  ctx.lineWidth = 1.0;
  for (const frac of [-0.90, -0.34, 0.34, 0.90]) {
    ctx.beginPath();
    ctx.moveTo(frac * 3.2, 0);
    ctx.lineTo(frac * canopyR, relY);
    ctx.stroke();
  }

  // Classic curved 5-panel parachute dome with scalloped bottom edge
  const panels = 5;
  for (let i = 0; i < panels; i += 1) {
    const a0 = Math.PI + (Math.PI * i) / panels;
    const a1 = Math.PI + (Math.PI * (i + 1)) / panels;
    ctx.fillStyle = i % 2 === 0 ? pal.c1 : pal.c2;
    ctx.beginPath();
    ctx.moveTo(0, relY + 2);
    ctx.arc(0, relY, canopyR, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  // Crisp outer rim
  ctx.strokeStyle = pal.shade;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, relY, canopyR, Math.PI, Math.PI * 2);
  ctx.stroke();

  // Top vent dot / seasonal finial
  ctx.fillStyle = pal.trim;
  ctx.beginPath();
  ctx.arc(0, relY - canopyR - 1, isMini ? 2.1 : 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the character-adapted parachute:
 *   - Crabs: two claws holding both sides of an overhead billowing cloth sheet
 *   - Whales: strapped dorsal parachute backpack + 4-line multi-panel canopy
 */
export function drawParachuteProp(ctx, actor, season = 'off', timeSec = 0) {
  if (!hasCanvasPaths(ctx)) return;
  const isWhale = actor.id.includes('whale');
  const openRaw = typeof actor.parachuteAge === 'number'
    ? Math.min(1, Math.max(0.12, actor.parachuteAge / 0.24))
    : 1;
  const open = openRaw < 1
    ? 1 + Math.sin(openRaw * Math.PI) * 0.1 - (1 - openRaw) * (1 - openRaw) * 0.85
    : 1;

  if (isWhale) {
    drawWhaleBackpackParachute(ctx, actor, season, timeSec, open);
  } else {
    drawCrabClothGlider(ctx, actor, season, timeSec, open);
  }
}

/**
 * Draws an active non-parachute prop attached cleanly in actor-local space
 * (origin = bottom-center, facing = +1 right).
 */
export function drawActorProp(ctx, actor, propName, season = 'off', timeSec = 0) {
  if (!propName || propName === 'none' || !hasCanvasPaths(ctx)) return;
  if (propName === 'parachute') {
    drawParachuteProp(ctx, actor, season, timeSec);
    return;
  }
  const isWhale = actor.id.includes('whale');
  const isMini = actor.role === 'mini';
  const s = isMini ? 2.4 : 3.0;

  ctx.save();
  if (propName === 'jetpack') {
    // Sleek compact low-profile dash thruster with alpha fade & tapered plume
    const alpha = typeof actor.dashAlpha === 'number' ? Math.max(0, Math.min(1, actor.dashAlpha)) : 1;
    const isBurst = !actor.dashPhase || actor.dashPhase === 'burst';
    ctx.globalAlpha = alpha;
    const jx = -actor.w * 0.42;
    const jy = -actor.h * 0.48;
    // Compact rounded nozzle pod tucked neatly near the back
    ctx.fillStyle = '#334155';
    ctx.fillRect(jx - s * 1.4, jy - s * 1.1, s * 1.8, s * 2.2);
    ctx.fillStyle = season === 'spring' ? '#DC2626' : isWhale ? '#4D6BFE' : '#D97757';
    ctx.fillRect(jx - s * 1.1, jy - s * 0.8, s * 1.1, s * 1.6);
    // Horizontal tapered exhaust plume behind thruster
    const len = isBurst ? 13 + Math.sin(timeSec * 48 + actor.animPhase) * 4.5 : 5 + Math.sin(timeSec * 28) * 1.5;
    ctx.fillStyle = isBurst ? '#38BDF8' : '#FDE68A';
    ctx.globalAlpha = alpha * (isBurst ? 0.85 : 0.55);
    ctx.beginPath();
    ctx.moveTo(jx - s * 1.4, jy - s * 0.75);
    ctx.lineTo(jx - s * 1.4 - len, jy);
    ctx.lineTo(jx - s * 1.4, jy + s * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.moveTo(jx - s * 1.4, jy - s * 0.36);
    ctx.lineTo(jx - s * 1.4 - len * 0.58, jy);
    ctx.lineTo(jx - s * 1.4, jy + s * 0.36);
    ctx.closePath();
    ctx.fill();
  } else if (propName === 'shades') {
    const ey = -actor.h + (isWhale ? (isMini ? 16 : 23) : (isMini ? 9 : 13));
    const ex = isWhale ? (isMini ? 8 : 13) : 0;
    ctx.fillStyle = '#0F172A';
    if (isWhale) {
      ctx.fillRect(ex - s * 1.2, ey - s * 0.6, s * 2.8, s * 1.8);
      ctx.fillRect(ex - s * 3.6, ey - s * 0.2, s * 2.6, s * 0.6);
    } else {
      ctx.fillRect(ex - s * 3.6, ey - s * 0.5, s * 2.8, s * 1.7);
      ctx.fillRect(ex + s * 0.8, ey - s * 0.5, s * 2.8, s * 1.7);
      ctx.fillRect(ex - s * 1.0, ey - s * 0.2, s * 2.0, s * 0.6);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    if (isWhale) {
      ctx.fillRect(ex - s * 0.7, ey - s * 0.25, s * 0.9, s * 0.5);
    } else {
      ctx.fillRect(ex - s * 3.0, ey - s * 0.2, s * 0.9, s * 0.5);
      ctx.fillRect(ex + s * 1.4, ey - s * 0.2, s * 0.9, s * 0.5);
    }
  } else if (propName === 'mug') {
    const mx = actor.w * 0.44;
    const my = -actor.h * 0.36;
    if (season === 'newyear') {
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.moveTo(mx - 3, my - 10);
      ctx.lineTo(mx + 3, my - 10);
      ctx.lineTo(mx + 1.5, my - 2);
      ctx.lineTo(mx - 1.5, my - 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(mx - 0.8, my - 2, 1.6, 5);
      ctx.fillRect(mx - 3, my + 2.5, 6, 1.5);
    } else {
      ctx.fillStyle = season === 'christmas' ? '#DC2626' : season === 'spring' ? '#B91C1C' : '#F8FAFC';
      ctx.fillRect(mx - 4, my - 6, 8, 8);
      ctx.strokeStyle = season === 'spring' ? '#FBBF24' : '#CBD5E1';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(mx + 4.5, my - 2, 2.5, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.fillStyle = '#78350F';
      ctx.fillRect(mx - 3, my - 5.5, 6, 1.6);
      const st = Math.sin(timeSec * 4.5 + actor.animPhase) * 2;
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(mx, my - 8);
      safeQuad(ctx, mx + st, my - 12, mx - st * 0.6, my - 16);
      ctx.stroke();
    }
  } else if (propName === 'sleepPillow') {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.beginPath();
    safeEllipse(ctx, -actor.w * 0.38, -5, isMini ? 8 : 11, isMini ? 4.5 : 5.8, -0.1);
    ctx.fill();
    ctx.fillStyle = 'rgba(167, 139, 250, 0.45)';
    ctx.beginPath();
    safeEllipse(ctx, -actor.w * 0.38, -4.5, isMini ? 5 : 7, isMini ? 2.5 : 3.2, -0.1);
    ctx.fill();
  } else if (propName === 'wand') {
    const wx = actor.w * 0.45;
    const wy = -actor.h * 0.56;
    const ang = -0.5 + Math.sin(timeSec * 8 + actor.animPhase) * 0.25;
    ctx.translate(wx, wy);
    ctx.rotate(ang);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -12);
    ctx.stroke();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(0, -14, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (propName === 'glowstick') {
    const gx = actor.w * 0.42;
    const gy = -actor.h * 0.58;
    const swing = Math.sin(timeSec * 10 + actor.animPhase) * 0.55;
    ctx.translate(gx, gy);
    ctx.rotate(swing);
    const col = season === 'spring' ? '#FBBF24' : season === 'christmas' ? '#22C55E' : '#F472B6';
    ctx.fillStyle = col;
    ctx.fillRect(-1.8, -14, 3.6, 13);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-2, -1, 4, 5);
  } else if (propName === 'alertSign') {
    const ax = actor.w * 0.36;
    const ay = -actor.h - 10;
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(ax, ay, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(ax - 1.2, ay - 4.5, 2.4, 5.5);
    ctx.fillRect(ax - 1.2, ay + 2.5, 2.4, 2.2);
  }
  ctx.restore();
}

/**
 * Draws a soaring paper airplane projectile (world stage coords).
 */
export function drawPaperPlane(ctx, p) {
  if (!hasCanvasPaths(ctx)) return;
  const ang = Math.atan2(p.vy, p.vx);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(ang);
  ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
  ctx.fillStyle = p.color || '#E0F2FE';
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(-7, -5.5);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-7, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(77, 107, 254, 0.55)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(-4, 0);
  ctx.stroke();
  ctx.restore();
}

export const EMOTION_IDS = Object.freeze([
  'tantrum',
  'shy',
  'stretch',
  'shock',
  'smug',
]);

/**
 * Draws crisp pixel-art anthropomorphic emotion badges in actor-local space
 * (origin = bottom-center, facing = +1 right).
 */
export function drawEmotionBadge(ctx, actor, emotion, timeSec = 0) {
  if (!ctx || !emotion || !hasCanvasPaths(ctx)) return;
  const isMini = actor.role === 'mini';
  const topY = -actor.h - (isMini ? 8 : 11);
  ctx.save();
  try {
    if (emotion === 'tantrum') {
      const pulse = 1 + Math.sin(timeSec * 18) * 0.14;
      const vx = actor.w * 0.34;
      const vy = topY + 2;
      ctx.translate(vx, vy);
      safeScale(ctx, pulse, pulse);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -1.5); ctx.lineTo(-1, -1.5); ctx.lineTo(-1, -4.5);
      ctx.moveTo(4, -1.5); ctx.lineTo(1, -1.5); ctx.lineTo(1, -4.5);
      ctx.moveTo(-4, 2.0); ctx.lineTo(-1, 2.0); ctx.lineTo(-1, 5.0);
      ctx.moveTo(4, 2.0); ctx.lineTo(1, 2.0); ctx.lineTo(1, 5.0);
      ctx.stroke();
    } else if (emotion === 'shy') {
      const blushY = -actor.h * 0.44;
      const blushA = 0.55 + Math.sin(timeSec * 6) * 0.18;
      ctx.fillStyle = `rgba(251, 113, 133, ${blushA.toFixed(2)})`;
      ctx.fillRect(-actor.w * 0.28, blushY, isMini ? 5 : 7, isMini ? 3 : 4);
      ctx.fillRect(actor.w * 0.14, blushY, isMini ? 5 : 7, isMini ? 3 : 4);
      ctx.fillStyle = '#FDA4AF';
      const dotY = topY + 2;
      for (let i = 0; i < 3; i += 1) {
        const lift = Math.sin(timeSec * 7 + i * 0.9) * 1.4;
        ctx.fillRect(-6 + i * 5, dotY + lift, 2.6, 2.6);
      }
    } else if (emotion === 'stretch') {
      const sy = topY + 2 + Math.sin(timeSec * 4) * 1.5;
      ctx.strokeStyle = '#93C5FD';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8, sy);
      safeQuad(ctx, -3, sy - 4, 2, sy);
      safeQuad(ctx, 7, sy + 4, 12, sy);
      ctx.stroke();
      ctx.fillStyle = '#BAE6FD';
      ctx.fillRect(actor.w * 0.26, sy - 6, 3, 3);
    } else if (emotion === 'shock') {
      const bounce = Math.abs(Math.sin(timeSec * 16)) * 3;
      const sx = actor.w * 0.12;
      const sy = topY - bounce;
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(sx - 2, sy - 10, 4, 9);
      ctx.fillRect(sx - 2, sy + 1, 4, 4);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx - 9, sy - 6); ctx.lineTo(sx - 5, sy - 3);
      ctx.moveTo(sx + 9, sy - 6); ctx.lineTo(sx + 5, sy - 3);
      ctx.stroke();
    } else if (emotion === 'smug') {
      const phase = (timeSec * 2.2) % 1;
      const s = 4 + Math.sin(phase * Math.PI) * 3.5;
      const gx = actor.w * 0.34;
      const gy = topY + 2;
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(gx - s * 0.5, gy - 1, s, 2);
      ctx.fillRect(gx - 1, gy - s * 0.5, 2, s);
    }
  } finally {
    ctx.restore();
  }
}
