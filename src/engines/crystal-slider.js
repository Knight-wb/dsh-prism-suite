export const PROXIMITY_ATTACK_SEC = 0.045;
export const PROXIMITY_RELEASE_SEC = 0.28;
export const STAR_COUNT = 22;
export const EFFORT_LEVELS = Object.freeze(['Off', 'Low', 'Medium', 'High', 'Max']);

const SPRING_STIFFNESS = 420;
const SPRING_DAMPING = 30;
const SPRING_FIXED_DT = 1 / 120;
const MAX_FRAME_DT = 0.05;
const CRYSTAL_STYLE_ID = 'dsh-obsidian-prism-crystal-style';
const PROXIMITY_RADIUS_PX = 115;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash01(seed) {
  let x = (seed | 0) + 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  x = (x ^ (x >>> 16)) >>> 0;
  return x / 4294967295;
}

function hexToRgb01(hex, fallback = [0.49, 0.61, 1.0]) {
  if (typeof hex !== 'string') return fallback;
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * Exponential asymmetric smoothing: fast optical wake-up (attackSec), slow crystalline decay (releaseSec).
 */
export function stepAsymmetricSmooth(
  current,
  target,
  dt,
  attackSec = PROXIMITY_ATTACK_SEC,
  releaseSec = PROXIMITY_RELEASE_SEC,
) {
  if (
    typeof current !== 'number' ||
    !Number.isFinite(current) ||
    typeof target !== 'number' ||
    !Number.isFinite(target) ||
    typeof dt !== 'number' ||
    !Number.isFinite(dt) ||
    dt <= 0
  ) {
    return current;
  }
  if (current === target) return target;

  const tau = target > current ? attackSec : releaseSec;
  if (typeof tau !== 'number' || !Number.isFinite(tau) || tau <= 0) {
    return target;
  }

  const alpha = 1 - Math.exp(-dt / tau);
  const next = current + (target - current) * alpha;
  if (target > current) {
    return next > target ? target : next < current ? current : next;
  }
  return next < target ? target : next > current ? current : next;
}

/**
 * Deterministic hash-based starfield layout in [0, 1] (zero Math.random()).
 */
export function generateStarfield(count = STAR_COUNT) {
  const n = typeof count === 'number' && Number.isFinite(count) ? Math.max(0, Math.floor(count)) : STAR_COUNT;
  const stars = [];
  for (let i = 0; i < n; i += 1) {
    const hU = hash01(i * 101 + 7);
    const hV = hash01(i * 197 + 19);
    const hSize = hash01(i * 313 + 41);
    const hBright = hash01(i * 449 + 67);
    const hPhase = hash01(i * 593 + 89);
    const hSpeed = hash01(i * 733 + 113);

    // Stratified across horizontal track to avoid visual clumping
    const cell = (i + 0.18 + hU * 0.64) / Math.max(1, n);
    stars.push({
      u: clamp(0.03 + cell * 0.94, 0, 1),
      v: clamp(0.14 + hV * 0.72, 0, 1),
      size: 0.28 + hSize * 0.72,
      brightness: 0.36 + hBright * 0.64,
      twinklePhase: hPhase,
      twinkleSpeed: 0.32 + hSpeed * 0.68,
    });
  }
  return stars;
}

function parseEffortIndex(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return clamp(Math.round(raw), 0, EFFORT_LEVELS.length - 1);
  }
  if (typeof raw !== 'string') return -1;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return -1;
  if (/^(?:off|none|disabled|关闭|无)$/i.test(trimmed)) return 0;
  if (/^(?:low|minimal|低)$/i.test(trimmed)) return 1;
  if (/^(?:default|auto|medium|normal|balanced|默认|自动|中|均衡)$/i.test(trimmed)) return 2;
  if (/^(?:high|高)$/i.test(trimmed)) return 3;
  if (/^(?:extra[\s_-]*high|x[\s_-]*high|max|ultra|极高|最大|超高)$/i.test(trimmed)) return 4;

  // Extract trailing/embedded effort token from combined labels like "DeepSeek-V4.1-Flash Default"
  if (/\b(?:extra[\s_-]*high|x[\s_-]*high|max|ultra)\b|极高|最大|超高/i.test(trimmed)) return 4;
  if (/\bhigh\b|(?<![a-z])高(?![a-z])/i.test(trimmed)) return 3;
  if (/\b(?:default|auto|medium|normal|balanced)\b|默认|自动|均衡/i.test(trimmed)) return 2;
  if (/\b(?:low|minimal)\b|(?<![a-z])低(?![a-z])/i.test(trimmed)) return 1;
  if (/\b(?:off|none|disabled)\b|关闭/i.test(trimmed)) return 0;
  return -1;
}

const CRYSTAL_VERTEX_SHADER = `#version 300 es
out vec2 v_uv;
void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  v_uv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const CRYSTAL_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform vec2 u_res;
uniform vec2 u_pointer;
uniform float u_proximity;
uniform float u_time;
uniform float u_radius;
uniform float u_intensity;
uniform float u_isDark;
uniform vec3 u_accent;
uniform vec3 u_secondary;

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float roundedBoxSdf(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

// Returns vec4(edgeDist, normalX, normalY, cellId)
vec4 facetVoronoi(vec2 x) {
  vec2 n = floor(x);
  vec2 f = fract(x);
  float f1 = 8.0;
  float f2 = 8.0;
  vec2 bestVec = vec2(0.0);
  float bestId = 0.0;

  for (int j = -1; j <= 1; j += 1) {
    for (int i = -1; i <= 1; i += 1) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
      // Cut-crystal faceted jitter (static crisp geometry)
      vec2 r = g + (0.18 + 0.64 * o) - f;
      float d = dot(r, r);
      if (d < f1) {
        f2 = f1;
        f1 = d;
        bestVec = r;
        bestId = o.x;
      } else if (d < f2) {
        f2 = d;
      }
    }
  }

  float edge = sqrt(f2) - sqrt(f1);
  vec2 normal = normalize(bestVec + vec2(1e-4));
  return vec4(edge, normal.x, normal.y, bestId);
}

// Cauchy-inspired spectral RGB dispersion across crystal facet angles
vec3 cauchySpectrum(float t, float isDark) {
  float a = fract(t) * 6.2831853;
  vec3 prism = 0.5 + 0.5 * cos(a + vec3(0.0, 2.0944, 4.1888));
  if (isDark > 0.5) {
    return mix(vec3(0.75, 0.85, 1.0), prism * 1.15, 0.72);
  }
  return mix(vec3(0.12, 0.25, 0.58), prism * 0.88, 0.76);
}

void main() {
  vec2 pxPos = v_uv * u_res;
  vec2 halfSize = u_res * 0.5;
  float rad = min(u_radius, min(halfSize.x, halfSize.y));
  float dBox = roundedBoxSdf(pxPos - halfSize, halfSize - vec2(0.5), rad);
  float clipMask = smoothstep(1.0, -0.5, dBox);
  if (clipMask <= 0.001) {
    fragColor = vec4(0.0);
    return;
  }

  // Facet grid scaled cleanly to bar aspect ratio
  vec2 aspectUv = vec2(v_uv.x * (u_res.x / max(u_res.y, 1.0)), v_uv.y);
  vec2 vorCoord = aspectUv * 3.2;
  vec4 vor = facetVoronoi(vorCoord);
  float edgeDist = vor.x;
  vec2 fNorm = vor.yz;
  float cellId = vor.w;

  // Pointer optical light vector
  vec2 pDir = vec2(v_uv.x - u_pointer.x, (1.0 - v_uv.y) - u_pointer.y);
  float pDist = length(pDir * vec2(u_res.x / max(u_res.y, 1.0), 1.0));
  vec3 lightDir = normalize(vec3(-pDir.x * 2.2, pDir.y * 2.2, 0.65));
  vec3 surfNorm = normalize(vec3(fNorm * 0.68, 0.74));

  float ndl = max(dot(surfNorm, lightDir), 0.0);
  float spec = pow(ndl, 10.0) * (0.28 + u_proximity * 0.95);
  float glint = pow(max(dot(reflect(-lightDir, surfNorm), vec3(0.0, 0.0, 1.0)), 0.0), 22.0);
  float sweep = exp(-pDist * pDist * 1.45) * u_proximity;

  // Bevel ridges with Cauchy RGB chromatic dispersion offset
  float bevel = smoothstep(0.14, 0.012, edgeDist);
  float bevelR = smoothstep(0.13, 0.010, facetVoronoi(vorCoord + fNorm * 0.032).x);
  float bevelB = smoothstep(0.13, 0.010, facetVoronoi(vorCoord - fNorm * 0.032).x);
  vec3 dispersion = vec3(bevelR, bevel, bevelB);

  vec3 spectrum = cauchySpectrum(cellId + ndl * 0.45 + u_pointer.x * 0.35 + u_time * 0.04, u_isDark);
  vec3 baseFacet = mix(u_accent, u_secondary, cellId);
  vec3 rimHighlight = exp(-abs(dBox) * 0.55) * mix(u_accent, spectrum, 0.55);

  float energy = (0.14 + u_proximity * 0.86) * (0.42 + u_intensity * 0.68);
  vec3 col;
  float alpha;

  if (u_isDark > 0.5) {
    col = baseFacet * (0.18 + ndl * 0.38)
        + dispersion * spectrum * (0.55 + sweep * 0.75)
        + vec3(0.95, 0.98, 1.0) * (spec * 0.42 + glint * 0.58 * u_proximity)
        + rimHighlight * (0.45 + u_proximity * 0.55);
    alpha = clamp(
      (0.08 + bevel * 0.24 + spec * 0.24 + sweep * 0.22 + exp(-abs(dBox) * 0.6) * 0.38) * energy,
      0.0,
      0.72
    );
  } else {
    // Light mode: crisp jewel refraction & darker sapphire bevel edges so text remains legible
    col = mix(baseFacet * 0.75, spectrum, 0.45) * (0.35 + ndl * 0.45)
        + dispersion * spectrum * (0.48 + sweep * 0.62)
        + vec3(1.0) * (glint * 0.52 * u_proximity)
        + rimHighlight * (0.52 + u_proximity * 0.42);
    alpha = clamp(
      (0.06 + bevel * 0.22 + spec * 0.18 + sweep * 0.18 + exp(-abs(dBox) * 0.6) * 0.34) * energy,
      0.0,
      0.56
    );
  }

  alpha *= clipMask;
  fragColor = vec4(col * alpha, alpha);
}
`;

function createWebGL2CrystalRenderer(canvas) {
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
  } catch {
    return null;
  }
  if (!gl) return null;

  function compile(type, src) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  const vs = compile(gl.VERTEX_SHADER, CRYSTAL_VERTEX_SHADER);
  const fs = compile(gl.FRAGMENT_SHADER, CRYSTAL_FRAGMENT_SHADER);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const vao = gl.createVertexArray();
  const locs = {
    res: gl.getUniformLocation(program, 'u_res'),
    pointer: gl.getUniformLocation(program, 'u_pointer'),
    proximity: gl.getUniformLocation(program, 'u_proximity'),
    time: gl.getUniformLocation(program, 'u_time'),
    radius: gl.getUniformLocation(program, 'u_radius'),
    intensity: gl.getUniformLocation(program, 'u_intensity'),
    isDark: gl.getUniformLocation(program, 'u_isDark'),
    accent: gl.getUniformLocation(program, 'u_accent'),
    secondary: gl.getUniformLocation(program, 'u_secondary'),
  };

  return {
    kind: 'webgl2',
    render(state, theme) {
      if (gl.isContextLost?.()) return false;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform2f(locs.res, canvas.width, canvas.height);
      gl.uniform2f(locs.pointer, state.pointerU, state.pointerV);
      gl.uniform1f(locs.proximity, state.proximity);
      gl.uniform1f(locs.time, state.time);
      gl.uniform1f(locs.radius, state.borderRadius * state.dpr);
      gl.uniform1f(locs.intensity, theme.intensity);
      gl.uniform1f(locs.isDark, theme.isDark ? 1.0 : 0.0);
      gl.uniform3fv(locs.accent, theme.accentRgb);
      gl.uniform3fv(locs.secondary, theme.secondaryRgb);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
    dispose() {
      try {
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
      } catch {
        // Ignore teardown failures
      }
    },
  };
}

function drawRoundedClip(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function createCanvas2DCrystalRenderer(canvas) {
  let ctx = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    return null;
  }
  if (!ctx) return null;

  // Precomputed deterministic triangular crystal facets in normalized [0..1] space
  const facets = [];
  const cols = 7;
  for (let i = 0; i < cols; i += 1) {
    const x0 = i / cols;
    const x1 = (i + 1) / cols;
    const xm = x0 + (0.28 + hash01(i * 29 + 5) * 0.44) / cols;
    const ym = 0.22 + hash01(i * 43 + 11) * 0.56;
    facets.push({ pts: [[x0, 0], [x1, 0], [xm, ym]], id: hash01(i * 71 + 3) });
    facets.push({ pts: [[x0, 1], [x1, 1], [xm, ym]], id: hash01(i * 89 + 17) });
    facets.push({ pts: [[x0, 0], [x0, 1], [xm, ym]], id: hash01(i * 107 + 23) });
  }

  return {
    kind: '2d',
    render(state, theme) {
      const w = canvas.width;
      const h = canvas.height;
      const cssW = Math.max(1, w / state.dpr);
      const cssH = Math.max(1, h / state.dpr);
      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.scale(state.dpr, state.dpr);

      drawRoundedClip(ctx, 0.5, 0.5, cssW - 1, cssH - 1, state.borderRadius);
      ctx.clip();

      const energy = (0.14 + state.proximity * 0.86) * (0.45 + theme.intensity * 0.65);
      const ar = Math.round(theme.accentRgb[0] * 255);
      const ag = Math.round(theme.accentRgb[1] * 255);
      const ab = Math.round(theme.accentRgb[2] * 255);
      const sr = Math.round(theme.secondaryRgb[0] * 255);
      const sg = Math.round(theme.secondaryRgb[1] * 255);
      const sb = Math.round(theme.secondaryRgb[2] * 255);

      for (const f of facets) {
        ctx.beginPath();
        ctx.moveTo(f.pts[0][0] * cssW, f.pts[0][1] * cssH);
        ctx.lineTo(f.pts[1][0] * cssW, f.pts[1][1] * cssH);
        ctx.lineTo(f.pts[2][0] * cssW, f.pts[2][1] * cssH);
        ctx.closePath();

        const cx = (f.pts[0][0] + f.pts[1][0] + f.pts[2][0]) / 3;
        const dist = Math.abs(cx - state.pointerU);
        const lit = Math.exp(-dist * dist * 5.0) * state.proximity;
        const r = Math.round(ar * (1 - f.id) + sr * f.id);
        const g = Math.round(ag * (1 - f.id) + sg * f.id);
        const b = Math.round(ab * (1 - f.id) + sb * f.id);

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${((theme.isDark ? 0.14 : 0.09) + lit * 0.24) * energy})`;
        ctx.fill();
        ctx.strokeStyle = theme.isDark
          ? `rgba(210, 232, 255, ${(0.14 + lit * 0.42) * energy})`
          : `rgba(${r}, ${g}, ${b}, ${(0.22 + lit * 0.35) * energy})`;
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }

      // Pointer dispersion glint
      if (state.proximity > 0.01) {
        const gx = state.pointerU * cssW;
        const gy = state.pointerV * cssH;
        const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, Math.max(cssW * 0.36, 48));
        grad.addColorStop(0, theme.isDark ? `rgba(255, 255, 255, ${0.32 * state.proximity})` : `rgba(${ar}, ${ag}, ${ab}, ${0.24 * state.proximity})`);
        grad.addColorStop(0.45, `rgba(${sr}, ${sg}, ${sb}, ${0.14 * state.proximity})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cssW, cssH);
      }

      // Crisp prism outer rim
      drawRoundedClip(ctx, 0.75, 0.75, cssW - 1.5, cssH - 1.5, state.borderRadius);
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, ${(0.26 + state.proximity * 0.45) * energy})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.restore();
      return true;
    },
    dispose() {},
  };
}

function buildCrystalStyles() {
  return `
.dsh-prism-crystal-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
  border-radius: inherit;
}
.dsh-prism-effort-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  border-radius: inherit;
}
.dsh-prism-effort-stops {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: center;
  gap: 2px;
  width: 100%;
  height: 100%;
  padding: 2px 4px;
  box-sizing: border-box;
}
.dsh-prism-effort-stop {
  appearance: none;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 11px;
  font-weight: 500;
  line-height: 22px;
  border-radius: 999px;
  cursor: pointer;
  text-align: center;
  opacity: 0.72;
  transition: opacity 140ms ease, color 140ms ease, font-weight 140ms ease;
}
.dsh-prism-effort-stop:hover {
  opacity: 0.96;
}
.dsh-prism-effort-stop[data-active="true"] {
  opacity: 1;
  font-weight: 680;
}
[data-prism-effort-trigger="true"] {
  position: relative !important;
  overflow: hidden !important;
  border-radius: 999px !important;
  padding-inline: 10px !important;
  isolation: isolate;
}
[data-prism-effort-trigger="true"] > :not(.dsh-prism-effort-canvas) {
  position: relative;
  z-index: 1;
}
[data-prism-effort-trigger="true"] [class*="triggerLabel"] {
  color: #F8FAFC !important;
  text-shadow: 0 1px 3px rgba(10, 10, 20, 0.55);
}
:root[data-dsh-prism-dark="false"] [data-prism-effort-trigger="true"] [class*="triggerLabel"] {
  color: #1E1B4B !important;
  text-shadow: none;
}
[data-prism-effort-trigger="true"] [class*="triggerEffort"] {
  font-weight: 650 !important;
  transition: color 180ms ease, text-shadow 180ms ease;
}
[data-prism-effort-trigger="true"][data-prism-effort-tier="0"] [class*="triggerEffort"] {
  color: #94A3B8 !important;
}
[data-prism-effort-trigger="true"][data-prism-effort-tier="1"] [class*="triggerEffort"] {
  color: #38BDF8 !important;
  text-shadow: 0 0 8px rgba(56, 189, 248, 0.42);
}
[data-prism-effort-trigger="true"][data-prism-effort-tier="2"] [class*="triggerEffort"] {
  color: #93C5FD !important;
  text-shadow: 0 0 10px rgba(96, 165, 250, 0.52);
}
[data-prism-effort-trigger="true"][data-prism-effort-tier="3"] [class*="triggerEffort"] {
  color: #C4B5FD !important;
  text-shadow: 0 0 12px rgba(167, 139, 250, 0.65);
}
[data-prism-effort-trigger="true"][data-prism-effort-tier="4"] [class*="triggerEffort"] {
  color: #F0ABFC !important;
  text-shadow: 0 0 14px rgba(232, 121, 249, 0.78);
}
[data-root-light="true"] [data-prism-effort-trigger="true"] [class*="triggerEffort"],
:root[data-dsh-prism-dark="false"] [data-prism-effort-trigger="true"][data-prism-effort-tier="2"] [class*="triggerEffort"] {
  color: #4F46E5 !important;
  text-shadow: none;
}
:root[data-dsh-prism-dark="false"] [data-prism-effort-trigger="true"][data-prism-effort-tier="3"] [class*="triggerEffort"] {
  color: #6D28D9 !important;
  text-shadow: none;
}
:root[data-dsh-prism-dark="false"] [data-prism-effort-trigger="true"][data-prism-effort-tier="4"] [class*="triggerEffort"] {
  color: #A21CAF !important;
  text-shadow: none;
}
.dsh-prism-menu-effort-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 10px 11px;
  margin-bottom: 4px;
  border-radius: 11px;
  border: 1px solid rgba(196, 181, 253, 0.16);
  background: rgba(16, 14, 24, 0.66);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
}
:root[data-dsh-prism-dark="false"] .dsh-prism-menu-effort-card {
  background: rgba(241, 245, 255, 0.88);
  border-color: rgba(99, 102, 241, 0.22);
}
.dsh-prism-menu-effort-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
}
.dsh-prism-menu-effort-title {
  color: var(--dsh-prism-ink, #E8ECF4);
  opacity: 0.88;
}
.dsh-prism-menu-effort-val {
  color: #C084FC;
  font-weight: 700;
  text-shadow: 0 0 10px rgba(192, 132, 252, 0.45);
}
:root[data-dsh-prism-dark="false"] .dsh-prism-menu-effort-val {
  color: #7C3AED;
  text-shadow: none;
}
.dsh-prism-menu-effort-track {
  position: relative;
  height: 36px;
  border-radius: 999px;
  cursor: pointer;
  overflow: hidden;
  touch-action: none;
}
.dsh-prism-menu-effort-track canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
`;
}

/**
 * Mounts WebGL2 Voronoi cut-crystal bars and 22-starfield reasoning effort tracks.
 */
export function mountCrystalSlider(configStore, opts = {}) {
  const doc = 'doc' in opts ? opts.doc : typeof document !== 'undefined' ? document : null;
  const win = 'win' in opts ? opts.win : typeof window !== 'undefined' ? window : null;
  const onEffortChange = typeof opts.onEffortChange === 'function' ? opts.onEffortChange : null;

  const stars = generateStarfield(STAR_COUNT);

  let disposed = false;
  let sleeping = true;
  let rafId = null;
  let lastFrameMs = 0;
  let elapsed = 0;
  let mutationTimer = null;
  let styleEl = null;
  let mutationObserver = null;

  let pointerClientX = -9999;
  let pointerClientY = -9999;
  let pointerKnown = false;

  const crystals = new Map(); // hostEl -> entry
  const efforts = new Map(); // hostEl -> entry
  const menuCards = new Map(); // menuEl -> entry
  const cleanups = [];

  function addListener(target, type, fn, options) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, fn, options);
    cleanups.push(() => {
      try {
        target.removeEventListener(type, fn, options);
      } catch {
        // Ignore
      }
    });
  }

  function isEnabled() {
    const cfg = configStore?.get?.();
    return cfg?.modules?.crystalSlider !== false;
  }

  function getThemeParams() {
    const cfg = configStore?.get?.() ?? {};
    const isDark = Boolean(configStore?.resolveDark?.());
    const accent = configStore?.getAccentTokens?.() ?? {};
    const palette = configStore?.getActivePalette?.() ?? {};
    const accentRgb = Array.isArray(accent.rgb)
      ? [accent.rgb[0] / 255, accent.rgb[1] / 255, accent.rgb[2] / 255]
      : hexToRgb01(accent.primary ?? palette.accentHex);
    const secondaryRgb = hexToRgb01(accent.secondary, accentRgb);
    const intensity =
      typeof cfg.ambientIntensity === 'number' && Number.isFinite(cfg.ambientIntensity)
        ? clamp(cfg.ambientIntensity, 0, 1)
        : 0.85;
    return {
      isDark,
      accentRgb,
      secondaryRgb,
      accentPrimary: accent.primary ?? palette.accentHex ?? '#7C9CFF',
      accentSecondary: accent.secondary ?? palette.accentHex ?? '#C084FC',
      intensity,
    };
  }

  function ensureStyleTag() {
    if (!doc?.head || styleEl) return;
    const existing = doc.getElementById?.(CRYSTAL_STYLE_ID);
    if (existing) {
      styleEl = existing;
      return;
    }
    styleEl = doc.createElement('style');
    styleEl.id = CRYSTAL_STYLE_ID;
    styleEl.textContent = buildCrystalStyles();
    doc.head.appendChild(styleEl);
  }

  function ensurePositioned(el) {
    const prevInlinePosition = el.style?.position ?? '';
    let changed = false;
    if (win && typeof win.getComputedStyle === 'function') {
      try {
        const cs = win.getComputedStyle(el);
        if (cs && cs.position === 'static') {
          el.style.position = 'relative';
          changed = true;
        }
      } catch {
        // Ignore style inspection issues
      }
    }
    return () => {
      if (changed && el.style) {
        el.style.position = prevInlinePosition;
      }
    };
  }

  function readBorderRadius(el) {
    if (win && typeof win.getComputedStyle === 'function') {
      try {
        const br = parseFloat(win.getComputedStyle(el)?.borderTopLeftRadius || '10');
        if (Number.isFinite(br)) return br;
      } catch {
        // Ignore
      }
    }
    return 10;
  }

  function updateEntryRect(entry) {
    if (!entry.host || typeof entry.host.getBoundingClientRect !== 'function') return;
    const r = entry.host.getBoundingClientRect();
    const w = Math.max(1, r.width);
    const h = Math.max(1, r.height);
    entry.rect = { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: w, height: h };
    entry.borderRadius = readBorderRadius(entry.host);
    const dpr = Math.min(win?.devicePixelRatio || 1, 2);
    entry.dpr = dpr;
    const pw = Math.max(1, Math.round(w * dpr));
    const ph = Math.max(1, Math.round(h * dpr));
    if (entry.canvas.width !== pw || entry.canvas.height !== ph) {
      entry.canvas.width = pw;
      entry.canvas.height = ph;
    }
  }

  function computePointerProximity(rect) {
    if (!pointerKnown || !rect || rect.width <= 0 || rect.height <= 0) {
      return { target: 0, u: 0.5, v: 0.5 };
    }
    const dx =
      pointerClientX < rect.left
        ? rect.left - pointerClientX
        : pointerClientX > rect.right
          ? pointerClientX - rect.right
          : 0;
    const dy =
      pointerClientY < rect.top
        ? rect.top - pointerClientY
        : pointerClientY > rect.bottom
          ? pointerClientY - rect.bottom
          : 0;
    const dist = Math.hypot(dx, dy);
    const target = clamp(1 - dist / PROXIMITY_RADIUS_PX, 0, 1);
    const u = clamp((pointerClientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const v = clamp((pointerClientY - rect.top) / Math.max(1, rect.height), 0, 1);
    return { target, u, v };
  }

  function attachCrystal(host) {
    if (crystals.has(host) || !doc) return;
    ensureStyleTag();

    const restorePos = ensurePositioned(host);
    const canvas = doc.createElement('canvas');
    canvas.className = 'dsh-prism-crystal-canvas';
    canvas.setAttribute('data-prism-crystal-overlay', 'true');
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);

    let renderer = createWebGL2CrystalRenderer(canvas) ?? createCanvas2DCrystalRenderer(canvas);
    const entry = {
      host,
      canvas,
      renderer,
      rect: { left: 0, top: 0, right: 0, bottom: 0, width: 1, height: 1 },
      borderRadius: 10,
      dpr: Math.min(win?.devicePixelRatio || 1, 2),
      proximity: 0,
      targetProximity: 0,
      pointerU: 0.5,
      pointerV: 0.5,
      time: 0,
      ro: null,
      dispose() {
        if (this.ro) {
          this.ro.disconnect();
          this.ro = null;
        }
        this.renderer?.dispose();
        this.canvas.remove?.();
        if (this.compact) {
          host.removeAttribute?.('data-prism-effort-trigger');
          host.removeAttribute?.('data-prism-effort-tier');
        }
        restorePos();
      },
    };

    const onContextLost = (e) => {
      e.preventDefault?.();
      if (entry.renderer?.kind === 'webgl2') {
        entry.renderer.dispose();
        entry.renderer = createCanvas2DCrystalRenderer(canvas);
        renderCrystalEntry(entry, getThemeParams());
      }
    };
    canvas.addEventListener?.('webglcontextlost', onContextLost);
    const origDispose = entry.dispose.bind(entry);
    entry.dispose = () => {
      canvas.removeEventListener?.('webglcontextlost', onContextLost);
      origDispose();
    };

    if (typeof win?.ResizeObserver === 'function') {
      entry.ro = new win.ResizeObserver(() => {
        updateEntryRect(entry);
        renderCrystalEntry(entry, getThemeParams());
      });
      entry.ro.observe(host);
    }

    updateEntryRect(entry);
    crystals.set(host, entry);
    renderCrystalEntry(entry, getThemeParams());
  }

  function renderCrystalEntry(entry, theme) {
    if (!entry.renderer) return;
    const ok = entry.renderer.render(entry, theme);
    if (ok === false && entry.renderer.kind === 'webgl2') {
      entry.renderer.dispose();
      entry.renderer = createCanvas2DCrystalRenderer(entry.canvas);
      entry.renderer?.render(entry, theme);
    }
  }

  function findNativeEffortButtons(host) {
    if (typeof host.querySelectorAll !== 'function') return [];
    const btns = [...host.querySelectorAll('button, [role="radio"], [role="option"], [data-effort-level]')];
    const matched = [];
    for (const btn of btns) {
      if (btn.hasAttribute?.('data-prism-effort-stop')) continue;
      const lvl = parseEffortIndex(btn.getAttribute?.('data-effort-level') || btn.textContent || '');
      if (lvl >= 0) {
        matched.push({ el: btn, index: lvl });
      }
    }
    return matched.length >= 2 ? matched : [];
  }

  function readEffortText(host) {
    const effortSpan = host?.querySelector?.('[class*="triggerEffort"]');
    if (effortSpan && typeof effortSpan.textContent === 'string' && effortSpan.textContent.trim()) {
      return effortSpan.textContent.trim();
    }
    return host?.textContent || '';
  }

  function detectInitialEffortIndex(host, nativeButtons) {
    const attr =
      host.getAttribute?.('data-effort') ??
      host.getAttribute?.('data-prism-effort') ??
      host.getAttribute?.('data-reasoning-effort');
    const fromAttr = parseEffortIndex(attr || '');
    if (fromAttr >= 0) return fromAttr;

    for (const item of nativeButtons) {
      const el = item.el;
      if (
        el.getAttribute?.('aria-pressed') === 'true' ||
        el.getAttribute?.('aria-selected') === 'true' ||
        el.getAttribute?.('aria-checked') === 'true' ||
        el.getAttribute?.('data-active') === 'true' ||
        el.classList?.contains?.('active')
      ) {
        return item.index;
      }
    }

    const fromText = parseEffortIndex(readEffortText(host));
    return fromText >= 0 ? fromText : 2; // Default to 'Medium / Default' (index 2)
  }

  function renderFlowingPlasmaBar(ctx, cssW, cssH, padY, trackH, pillRadius, normPos, proximity, theme, compact, detentX) {
    const power = compact ? Math.max(0.28, normPos) : Math.max(0.08, normPos);
    const fillRight = compact ? cssW - 0.5 : Math.min(cssW - 1, detentX + trackH * 0.5);
    const cy = cssH * 0.5;

    // 1. Deep obsidian frosted trough
    drawRoundedClip(ctx, 0.75, padY, cssW - 1.5, trackH, pillRadius);
    ctx.fillStyle = theme.isDark
      ? (compact ? `rgba(18, 16, 30, ${(0.82 + proximity * 0.1).toFixed(2)})` : 'rgba(20, 18, 28, 0.90)')
      : (compact ? `rgba(226, 232, 252, ${(0.76 + proximity * 0.12).toFixed(2)})` : 'rgba(226, 232, 248, 0.78)');
    ctx.fill();

    ctx.save();
    ctx.clip();

    // 2. Flowing indigo -> royal violet -> vivid orchid plasma gradient
    if (fillRight > 3) {
      const speed = 0.65 + power * 1.95;
      const flowA = (elapsed * speed) % 1;
      const flowB = (elapsed * speed * 1.62 + 0.37) % 1;
      const span = Math.max(48, fillRight);
      const shift = Math.sin(elapsed * (3.0 + power * 4.8)) * (0.12 + power * 0.14);
      const fillGrad = ctx.createLinearGradient(0, 0, fillRight, 0);
      if (theme.isDark) {
        fillGrad.addColorStop(0, compact ? 'rgba(30, 27, 75, 0.78)' : (power > 0.65 ? '#312E81' : '#1E1B4B'));
        fillGrad.addColorStop(clamp(0.28 + shift * 0.5, 0.08, 0.44), compact ? 'rgba(79, 70, 229, 0.72)' : '#4F46E5');
        fillGrad.addColorStop(clamp(0.58 + shift, 0.36, 0.76), compact ? `rgba(124, 58, 237, ${(0.62 + power * 0.24).toFixed(2)})` : '#7C3AED');
        fillGrad.addColorStop(clamp(0.82 + shift * 0.4, 0.64, 0.93), power > 0.65 ? '#C026D3' : '#A855F7');
        fillGrad.addColorStop(1, power > 0.75 ? '#F0ABFC' : '#C084FC');
      } else {
        fillGrad.addColorStop(0, 'rgba(199, 210, 254, 0.85)');
        fillGrad.addColorStop(clamp(0.45 + shift, 0.25, 0.68), 'rgba(129, 140, 248, 0.76)');
        fillGrad.addColorStop(1, 'rgba(124, 58, 237, 0.72)');
      }
      drawRoundedClip(ctx, 0.75, padY, Math.max(1, fillRight - 0.75), trackH, pillRadius);
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // Dual racing shockwave energy bands surging violently left -> right
      for (const [f, alphaBase, bandW] of [
        [flowA, (compact ? 0.36 : 0.44) + power * 0.38, (compact ? 26 : 36) + power * 28],
        [flowB, (compact ? 0.22 : 0.28) + power * 0.30, (compact ? 16 : 24) + power * 20],
      ]) {
        const waveX = f * (span + bandW * 2) - bandW;
        const wg = ctx.createLinearGradient(waveX - bandW, 0, waveX + bandW, 0);
        wg.addColorStop(0, 'rgba(0,0,0,0)');
        wg.addColorStop(
          0.5,
          theme.isDark
            ? `rgba(245, 208, 254, ${Math.min(0.88, alphaBase).toFixed(2)})`
            : `rgba(255,255,255,${Math.min(0.85, alphaBase * 0.8).toFixed(2)})`,
        );
        wg.addColorStop(
          0.76,
          theme.isDark
            ? `rgba(125, 211, 252, ${Math.min(0.75, alphaBase * 0.6).toFixed(2)})`
            : `rgba(129,140,248,${(alphaBase * 0.5).toFixed(2)})`,
        );
        wg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = wg;
        ctx.fillRect(0, padY, fillRight, trackH);
      }
    }

    // 3. Streaking twinkling star-sparks flowing left -> right
    const sparkVel = 0.16 + power * (compact ? 0.72 : 0.96);
    const activeCount = compact ? Math.min(stars.length, 16) : stars.length;
    for (let i = 0; i < activeCount; i += 1) {
      const s = stars[i];
      const driftU = (s.u + elapsed * sparkVel * (0.48 + s.twinkleSpeed * 0.88)) % 1;
      const sx = driftU * cssW;
      const sy = padY + (0.16 + s.v * 0.68) * trackH;
      const lit = compact || driftU <= normPos + 0.05;
      const edgeFade = clamp(Math.min(driftU, 1 - driftU) / 0.06, 0, 1);
      const twinkle = 0.5 + 0.5 * Math.sin(s.twinklePhase * Math.PI * 2 + elapsed * (3.2 + s.twinkleSpeed * 5.0));
      const alpha =
        s.brightness *
        twinkle *
        edgeFade *
        (lit ? 0.78 + proximity * 0.22 : 0.14 + proximity * 0.10) *
        (0.62 + theme.intensity * 0.38);
      const radius = lit ? (compact ? 0.65 : 0.75) + s.size * (compact ? 0.95 : 1.25) : 0.55 + s.size * 0.6;

      if (lit && power > 0.22) {
        const tailLen = (compact ? 4 : 6) + s.size * (compact ? 11 : 18) * (0.28 + power * 1.15);
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(125, 211, 252, ${(alpha * 0.72).toFixed(2)})`
            : `rgba(255, 255, 255, ${(alpha * 0.66).toFixed(2)})`;
        ctx.lineWidth = Math.max(0.75, radius * 0.72);
        ctx.beginPath();
        ctx.moveTo(sx - tailLen, sy);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fillStyle = lit
        ? `rgba(255, 255, 255, ${alpha.toFixed(2)})`
        : theme.isDark
          ? `rgba(215, 226, 248, ${alpha.toFixed(2)})`
          : `rgba(52, 72, 104, ${(alpha * 0.7).toFixed(2)})`;
      ctx.fill();
    }

    ctx.restore();

    // 4. Electric luminous capsule border
    drawRoundedClip(ctx, 0.75, padY, cssW - 1.5, trackH, pillRadius);
    ctx.strokeStyle = theme.isDark
      ? `rgba(216, 180, 254, ${(0.28 + power * 0.42 + proximity * 0.2).toFixed(2)})`
      : `rgba(99, 102, 241, ${(0.34 + power * 0.30 + proximity * 0.2).toFixed(2)})`;
    ctx.lineWidth = compact ? 1.0 : 1 + normPos * 0.6;
    ctx.stroke();

    // 5. Full track: impact shockwave ring + glowing pure-white thumb knob
    if (!compact) {
      const knobR = Math.max(8, trackH * 0.5 - 3);
      if (normPos >= 0.45) {
        const ringT = (elapsed * (1.4 + normPos * 1.8)) % 1;
        const rr = knobR + ringT * (knobR * (1.1 + normPos * 1.0));
        ctx.strokeStyle = `rgba(240, 171, 252, ${((1 - ringT) * 0.62 * normPos).toFixed(2)})`;
        ctx.lineWidth = 1.6 * (1 - ringT * 0.5);
        ctx.beginPath();
        ctx.arc(detentX, cy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * (3.5 + normPos * 5.0));
      const knobGlow = ctx.createRadialGradient(
        detentX,
        cy,
        knobR * 0.3,
        detentX,
        cy,
        knobR * (2.0 + pulse * 0.5 + normPos * 0.6),
      );
      knobGlow.addColorStop(0, `rgba(255, 255, 255, ${(0.55 + pulse * 0.22).toFixed(2)})`);
      knobGlow.addColorStop(0.42, `rgba(217, 70, 239, ${(0.34 + normPos * 0.32 + pulse * 0.14).toFixed(2)})`);
      knobGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = knobGlow;
      ctx.beginPath();
      ctx.arc(detentX, cy, knobR * 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(detentX, cy, knobR, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  function renderEffortEntry(entry, theme) {
    const ctx = entry.ctx;
    if (!ctx) return;
    const w = entry.canvas.width;
    const h = entry.canvas.height;
    const cssW = Math.max(1, w / entry.dpr);
    const cssH = Math.max(1, h / entry.dpr);

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.scale(entry.dpr, entry.dpr);

    const padY = entry.compact ? 0.75 : 2;
    const trackH = Math.max(16, cssH - padY * 2);
    const pillRadius = entry.compact ? Math.min(cssH * 0.5, 999) : trackH * 0.5;
    const padX = entry.compact ? 8 : Math.max(trackH * 0.5, 16);
    const trackW = Math.max(1, cssW - padX * 2);
    const normPos = clamp(entry.springPos / (EFFORT_LEVELS.length - 1), 0, 1);
    const detentX = padX + normPos * trackW;

    renderFlowingPlasmaBar(ctx, cssW, cssH, padY, trackH, pillRadius, normPos, entry.proximity, theme, entry.compact, detentX);
    ctx.restore();
  }

  function renderMenuEffortCard(entry, theme) {
    const ctx = entry.ctx;
    if (!ctx) return;
    const w = entry.canvas.width;
    const h = entry.canvas.height;
    const cssW = Math.max(1, w / entry.dpr);
    const cssH = Math.max(1, h / entry.dpr);
    const count = Math.max(2, entry.options.length);
    const normPos = clamp(entry.springPos / (count - 1), 0, 1);
    const padY = 2;
    const trackH = Math.max(20, cssH - padY * 2);
    const pillRadius = trackH * 0.5;
    const padX = Math.max(trackH * 0.5, 16);
    const detentX = padX + normPos * Math.max(1, cssW - padX * 2);

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.scale(entry.dpr, entry.dpr);
    renderFlowingPlasmaBar(ctx, cssW, cssH, padY, trackH, pillRadius, normPos, 0.75, theme, false, detentX);
    ctx.restore();
  }

  function attachEffort(host) {
    if (efforts.has(host) || !doc) return;
    ensureStyleTag();

    const restorePos = ensurePositioned(host);
    const nativeButtons = findNativeEffortButtons(host);
    const isExplicitTrack =
      host.hasAttribute?.('data-prism-effort') ||
      host.hasAttribute?.('data-effort-selector') ||
      host.hasAttribute?.('data-reasoning-effort') ||
      host.classList?.contains?.('dsh-effort-selector');
    const compact = !isExplicitTrack && nativeButtons.length === 0;
    const initialIdx = detectInitialEffortIndex(host, nativeButtons);

    if (compact) {
      host.setAttribute?.('data-prism-effort-trigger', 'true');
      host.setAttribute?.('data-prism-effort-tier', String(initialIdx));
    }

    const canvas = doc.createElement('canvas');
    canvas.className = 'dsh-prism-effort-canvas';
    canvas.setAttribute('data-prism-effort-overlay', 'true');
    canvas.setAttribute('aria-hidden', 'true');
    if (host.firstChild) {
      host.insertBefore(canvas, host.firstChild);
    } else {
      host.appendChild(canvas);
    }

    let ctx = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }

    let stopsWrap = null;
    const stopButtons = [];
    const entryCleanups = [];

    const entry = {
      host,
      canvas,
      ctx,
      compact,
      rect: { left: 0, top: 0, right: 0, bottom: 0, width: 1, height: 1 },
      borderRadius: 10,
      dpr: Math.min(win?.devicePixelRatio || 1, 2),
      levelIndex: initialIdx,
      springPos: initialIdx,
      springVel: 0,
      springAccum: 0,
      proximity: 0,
      targetProximity: 0,
      ro: null,
      setLevel(nextIdx, emit = false) {
        const clamped = clamp(Math.round(nextIdx), 0, EFFORT_LEVELS.length - 1);
        this.levelIndex = clamped;
        const level = EFFORT_LEVELS[clamped];
        if (this.compact) {
          host.setAttribute?.('data-prism-effort-tier', String(clamped));
        }
        if (stopButtons.length > 0) {
          for (let i = 0; i < stopButtons.length; i += 1) {
            stopButtons[i].setAttribute('data-active', String(i === clamped));
            stopButtons[i].setAttribute('aria-pressed', String(i === clamped));
          }
        }
        if (emit) {
          host.setAttribute?.('data-effort', level);
          try {
            if (typeof win?.CustomEvent === 'function') {
              host.dispatchEvent?.(
                new win.CustomEvent('prism-effort-change', {
                  bubbles: true,
                  detail: { level, index: clamped },
                }),
              );
            }
          } catch {
            // Ignore CustomEvent issues
          }
          onEffortChange?.(level, clamped);
        }
        wake();
      },
      dispose() {
        if (this.ro) {
          this.ro.disconnect();
          this.ro = null;
        }
        while (entryCleanups.length > 0) {
          entryCleanups.pop()();
        }
        if (stopsWrap) {
          stopsWrap.remove?.();
          stopsWrap = null;
        }
        this.canvas.remove?.();
        if (this.compact) {
          host.removeAttribute?.('data-prism-effort-trigger');
          host.removeAttribute?.('data-prism-effort-tier');
        }
        restorePos();
      },
    };

    if (nativeButtons.length > 0) {
      for (const item of nativeButtons) {
        const onClick = () => {
          entry.setLevel(item.index, true);
        };
        item.el.addEventListener?.('click', onClick);
        entryCleanups.push(() => item.el.removeEventListener?.('click', onClick));
      }
    } else if (!compact) {
      // Declarative [data-prism-effort] container without native buttons -> render accessible stops
      stopsWrap = doc.createElement('div');
      stopsWrap.className = 'dsh-prism-effort-stops';
      stopsWrap.setAttribute('role', 'group');
      stopsWrap.setAttribute('aria-label', '推理强度档位');

      for (let i = 0; i < EFFORT_LEVELS.length; i += 1) {
        const lvl = EFFORT_LEVELS[i];
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'dsh-prism-effort-stop';
        btn.textContent = lvl;
        btn.setAttribute('data-prism-effort-stop', lvl);
        btn.setAttribute('data-active', String(i === initialIdx));
        btn.setAttribute('aria-pressed', String(i === initialIdx));
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          entry.setLevel(i, true);
        });
        stopsWrap.appendChild(btn);
        stopButtons.push(btn);
      }
      host.appendChild(stopsWrap);
    }

    if (typeof win?.ResizeObserver === 'function') {
      entry.ro = new win.ResizeObserver(() => {
        updateEntryRect(entry);
        renderEffortEntry(entry, getThemeParams());
      });
      entry.ro.observe(host);
    }

    updateEntryRect(entry);
    efforts.set(host, entry);
    renderEffortEntry(entry, getThemeParams());
    wake();
  }

  function attachMenuEffortCard(menuEl, options) {
    if (menuCards.has(menuEl) || !doc || options.length < 2) return;
    ensureStyleTag();

    const card = doc.createElement('div');
    card.className = 'dsh-prism-menu-effort-card';
    card.setAttribute('data-prism-injected-effort-card', 'true');

    const head = doc.createElement('div');
    head.className = 'dsh-prism-menu-effort-head';
    const title = doc.createElement('span');
    title.className = 'dsh-prism-menu-effort-title';
    title.textContent = '推理等级';
    const valEl = doc.createElement('span');
    valEl.className = 'dsh-prism-menu-effort-val';
    head.appendChild(title);
    head.appendChild(valEl);

    const track = doc.createElement('div');
    track.className = 'dsh-prism-menu-effort-track';
    track.setAttribute('role', 'slider');
    track.setAttribute('aria-label', '推理等级');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', String(options.length - 1));

    const canvas = doc.createElement('canvas');
    canvas.setAttribute('data-prism-effort-overlay', 'true');
    canvas.setAttribute('aria-hidden', 'true');
    track.appendChild(canvas);

    card.appendChild(head);
    card.appendChild(track);
    if (menuEl.firstChild) menuEl.insertBefore(card, menuEl.firstChild);
    else menuEl.appendChild(card);

    let ctx = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }

    const activeIdx = Math.max(
      0,
      options.findIndex((o) => o.el.getAttribute?.('aria-checked') === 'true' || o.el.getAttribute?.('aria-selected') === 'true'),
    );

    const entry = {
      menuEl,
      card,
      track,
      canvas,
      ctx,
      valEl,
      options,
      levelIndex: activeIdx,
      springPos: activeIdx,
      springVel: 0,
      springAccum: 0,
      dpr: Math.min(win?.devicePixelRatio || 1, 2),
      syncRect() {
        const r = track.getBoundingClientRect?.();
        const w = Math.max(120, r?.width || 220);
        const h = Math.max(24, r?.height || 36);
        const dpr = Math.min(win?.devicePixelRatio || 1, 2);
        this.dpr = dpr;
        const pw = Math.round(w * dpr);
        const ph = Math.round(h * dpr);
        if (canvas.width !== pw || canvas.height !== ph) {
          canvas.width = pw;
          canvas.height = ph;
        }
      },
      syncSelection(nextOptions) {
        this.options = nextOptions;
        const idx = Math.max(
          0,
          nextOptions.findIndex(
            (o) => o.el.getAttribute?.('aria-checked') === 'true' || o.el.getAttribute?.('aria-selected') === 'true',
          ),
        );
        this.levelIndex = idx;
        this.valEl.textContent = nextOptions[idx]?.label || '';
        track.setAttribute('aria-valuemax', String(Math.max(1, nextOptions.length - 1)));
        track.setAttribute('aria-valuenow', String(idx));
        track.setAttribute('aria-valuetext', nextOptions[idx]?.label || '');
      },
      dispose() {
        track.removeEventListener?.('pointerdown', onDown);
        win?.removeEventListener?.('pointermove', onMove);
        win?.removeEventListener?.('pointerup', onUp);
        card.remove?.();
      },
    };

    let dragging = false;
    function pickFromClientX(clientX, shouldClick) {
      const r = track.getBoundingClientRect?.();
      if (!r || r.width <= 0 || entry.options.length < 2) return;
      const ratio = clamp((clientX - r.left) / r.width, 0, 1);
      const idx = clamp(Math.round(ratio * (entry.options.length - 1)), 0, entry.options.length - 1);
      entry.levelIndex = idx;
      entry.valEl.textContent = entry.options[idx]?.label || '';
      track.setAttribute('aria-valuenow', String(idx));
      if (shouldClick) {
        entry.options[idx]?.el?.click?.();
      }
      wake();
    }
    const onDown = (e) => {
      e.preventDefault?.();
      e.stopPropagation?.();
      dragging = true;
      pickFromClientX(e.clientX ?? 0, false);
    };
    const onMove = (e) => {
      if (!dragging) return;
      pickFromClientX(e.clientX ?? 0, false);
    };
    const onUp = (e) => {
      if (!dragging) return;
      dragging = false;
      pickFromClientX(e.clientX ?? 0, true);
    };
    track.addEventListener?.('pointerdown', onDown);
    win?.addEventListener?.('pointermove', onMove);
    win?.addEventListener?.('pointerup', onUp);

    entry.syncSelection(options);
    entry.syncRect();
    menuCards.set(menuEl, entry);
    renderMenuEffortCard(entry, getThemeParams());
    wake();
  }

  function discoverTargets() {
    if (disposed || !doc || typeof doc.querySelectorAll !== 'function' || !isEnabled()) return;

    // 1. Prune detached hosts
    for (const [host, entry] of [...crystals.entries()]) {
      if (!host.isConnected && (!doc.body || !doc.body.contains?.(host))) {
        entry.dispose();
        crystals.delete(host);
      }
    }
    for (const [host, entry] of [...efforts.entries()]) {
      if (!host.isConnected && (!doc.body || !doc.body.contains?.(host))) {
        entry.dispose();
        efforts.delete(host);
      }
    }
    for (const [menuEl, entry] of [...menuCards.entries()]) {
      if (!menuEl.isConnected && (!doc.body || !doc.body.contains?.(menuEl))) {
        entry.dispose();
        menuCards.delete(menuEl);
      }
    }

    // 2. Discover Voronoi crystal bars
    const crystalNodes = doc.querySelectorAll(
      '[data-prism-crystal], [data-model-menu-header], [data-model-crystal], .dsh-model-menu-header, [role="menu"] [data-high-tier]',
    );
    for (const el of crystalNodes) {
      if (
        el &&
        !el.hasAttribute?.('data-prism-crystal-overlay') &&
        !el.hasAttribute?.('data-dsh-prism-vial') &&
        !el.closest?.('[data-dsh-prism-vial]')
      ) {
        attachCrystal(el);
      }
    }

    // 3. Discover 22-starfield reasoning effort tracks
    const effortNodes = doc.querySelectorAll(
      '[data-prism-effort], [data-effort-selector], [data-reasoning-effort], [data-model-effort], .dsh-effort-selector',
    );
    for (const el of effortNodes) {
      if (
        el &&
        !el.hasAttribute?.('data-prism-effort-overlay') &&
        !el.hasAttribute?.('data-dsh-prism-vial') &&
        !el.closest?.('[data-dsh-prism-vial]')
      ) {
        attachEffort(el);
      }
    }

    // 4. Match ONLY DeepSeek Harness composer inline model/effort trigger button (skip popup menu items so root menu text stays clean)
    const pillCandidates = doc.querySelectorAll('button, [role="button"]');
    const modelEffortRe = /(?:DeepSeek|Claude|Gemini|GPT)[^\n]{0,48}(?:\b(?:Off|None|Minimal|Low|Default|Auto|Medium|High|Extra\s*High|XHigh|Max|Ultra)\b|默认|极高|最大)/i;
    for (const el of pillCandidates) {
      if (efforts.has(el) || crystals.has(el) || el.closest?.('[data-dsh-prism-vial]')) continue;
      if (el.closest?.('[role="menu"], [role="listbox"], [data-prism-effort], [data-effort-selector], [data-reasoning-effort], [data-prism-injected-effort-card]')) continue;
      if (el.closest?.('[data-prism-settings], .dsh-prism-dock, .dsh-pets-dock, .pet-chat-composer, .dsh-pet-root, [data-dsh-pet]')) continue;
      const role = el.getAttribute?.('role');
      if (role === 'menuitem' || role === 'menuitemradio' || role === 'option') continue;
      const isDshModelTrigger = Boolean(el.querySelector?.('[data-model-id], [class*="triggerEffort"]'));
      const txt = (el.textContent || '').trim();
      if (isDshModelTrigger || (txt.length > 0 && txt.length <= 72 && modelEffortRe.test(txt))) {
        attachEffort(el);
      }
    }

    // 4b. Inject interactive full-width flowing plasma Reasoning Effort slider inside DSH effort submenu
    // Sort options ascending by semantic effort (Off -> Low -> Medium -> Default -> High -> Max) so Default shows rich mid-track plasma flow!
    const effortSortScore = (label) => {
      const low = label.trim().toLowerCase();
      if (/^(?:off|none|disabled|关闭|无)$/i.test(low)) return 0;
      if (/^(?:minimal)$/i.test(low)) return 1;
      if (/^(?:low|低)$/i.test(low)) return 2;
      if (/^(?:medium|normal|balanced|中|均衡)$/i.test(low)) return 3;
      if (/^(?:default|auto|默认|自动)$/i.test(low)) return 4;
      if (/^(?:high|高)$/i.test(low)) return 5;
      if (/^(?:extra[\s_-]*high|x[\s_-]*high|极高|超高)$/i.test(low)) return 6;
      if (/^(?:max|ultra|最大)$/i.test(low)) return 7;
      return parseEffortIndex(label) * 2;
    };
    const menus = doc.querySelectorAll('[role="menu"]');
    for (const menuEl of menus) {
      if (menuEl.querySelector?.('[data-model-id]')) continue;
      const radios = [...(menuEl.querySelectorAll?.('button[role="menuitemradio"]') || [])];
      if (radios.length < 2) continue;
      const options = [];
      for (const rBtn of radios) {
        const label = (rBtn.textContent || '').trim();
        if (label && parseEffortIndex(label) >= 0) {
          options.push({ el: rBtn, label, score: effortSortScore(label) });
        }
      }
      options.sort((a, b) => a.score - b.score);
      if (options.length >= 2) {
        const existing = menuCards.get(menuEl);
        if (existing) {
          existing.syncSelection(options);
          existing.syncRect();
        } else {
          attachMenuEffortCard(menuEl, options);
        }
      }
    }

    // 5. Sync active effort index if host DOM updated (e.g. pill text or active native stop)
    for (const [host, entry] of efforts.entries()) {
      const nativeButtons = findNativeEffortButtons(host);
      const detected = detectInitialEffortIndex(host, nativeButtons);
      if (detected >= 0 && detected !== entry.levelIndex) {
        entry.setLevel(detected, false);
      }
    }
  }

  function detachAll() {
    for (const entry of crystals.values()) {
      entry.dispose();
    }
    crystals.clear();
    for (const entry of efforts.values()) {
      entry.dispose();
    }
    efforts.clear();
    for (const entry of menuCards.values()) {
      entry.dispose();
    }
    menuCards.clear();
  }

  function stopLoop() {
    if (rafId !== null && win && typeof win.cancelAnimationFrame === 'function') {
      win.cancelAnimationFrame(rafId);
    }
    rafId = null;
    sleeping = true;
  }

  function stepEffortSpring(entry, dt) {
    entry.springAccum += dt;
    let steps = 0;
    while (entry.springAccum >= SPRING_FIXED_DT && steps < 8) {
      entry.springAccum -= SPRING_FIXED_DT;
      const force = SPRING_STIFFNESS * (entry.levelIndex - entry.springPos) - SPRING_DAMPING * entry.springVel;
      entry.springVel += force * SPRING_FIXED_DT;
      entry.springPos += entry.springVel * SPRING_FIXED_DT;
      steps += 1;
    }
    if (Math.abs(entry.levelIndex - entry.springPos) < 0.001 && Math.abs(entry.springVel) < 0.002) {
      entry.springPos = entry.levelIndex;
      entry.springVel = 0;
      return true;
    }
    return false;
  }

  function tick(now) {
    rafId = null;
    if (disposed || !isEnabled() || doc?.hidden) {
      stopLoop();
      return;
    }

    const rawDt = lastFrameMs > 0 ? (now - lastFrameMs) / 1000 : 1 / 60;
    lastFrameMs = now;
    const dt = clamp(rawDt, 0.0005, MAX_FRAME_DT);
    elapsed += dt;

    const theme = getThemeParams();
    let anyActive = false;

    for (const entry of crystals.values()) {
      const p = computePointerProximity(entry.rect);
      entry.targetProximity = p.target;
      if (p.target > 0.001) {
        entry.pointerU = p.u;
        entry.pointerV = p.v;
      }
      entry.proximity = stepAsymmetricSmooth(
        entry.proximity,
        entry.targetProximity,
        dt,
        PROXIMITY_ATTACK_SEC,
        PROXIMITY_RELEASE_SEC,
      );
      entry.time = elapsed;

      if (entry.proximity < 0.002 && entry.targetProximity === 0) {
        entry.proximity = 0;
      } else {
        anyActive = true;
      }
      renderCrystalEntry(entry, theme);
    }

    for (const entry of efforts.values()) {
      const p = computePointerProximity(entry.rect);
      entry.targetProximity = p.target;
      entry.proximity = stepAsymmetricSmooth(
        entry.proximity,
        entry.targetProximity,
        dt,
        PROXIMITY_ATTACK_SEC,
        PROXIMITY_RELEASE_SEC,
      );
      const springSettled = stepEffortSpring(entry, dt);
      if (entry.proximity < 0.002 && entry.targetProximity === 0) {
        entry.proximity = 0;
      } else {
        anyActive = true;
      }
      if (!springSettled) {
        anyActive = true;
      }
      // Keep plasma flow alive on both full tracks and bottom composer trigger pills when ambientIntensity > 0
      if (theme.intensity > 0.001) {
        anyActive = true;
      }
      renderEffortEntry(entry, theme);
    }

    for (const entry of menuCards.values()) {
      stepEffortSpring(entry, dt);
      if (theme.intensity > 0.001) {
        anyActive = true;
      }
      renderMenuEffortCard(entry, theme);
    }

    if (!anyActive) {
      stopLoop();
      return;
    }

    if (win && typeof win.requestAnimationFrame === 'function') {
      rafId = win.requestAnimationFrame(tick);
    }
  }

  function wake() {
    if (disposed || !isEnabled() || doc?.hidden) return;
    if (crystals.size === 0 && efforts.size === 0 && menuCards.size === 0) return;
    sleeping = false;
    if (rafId === null && win && typeof win.requestAnimationFrame === 'function') {
      lastFrameMs = 0;
      rafId = win.requestAnimationFrame(tick);
    }
  }

  function scheduleDiscovery() {
    if (disposed || !isEnabled() || mutationTimer !== null) return;
    if (win && typeof win.setTimeout === 'function') {
      mutationTimer = win.setTimeout(() => {
        mutationTimer = null;
        discoverTargets();
      }, 48);
    } else {
      discoverTargets();
    }
  }

  function syncAllRects() {
    for (const entry of crystals.values()) updateEntryRect(entry);
    for (const entry of efforts.values()) updateEntryRect(entry);
    for (const entry of menuCards.values()) entry.syncRect();
  }

  function mountHostListeners() {
    if (!doc || !win) return;

    addListener(
      win,
      'pointermove',
      (e) => {
        pointerClientX = e.clientX;
        pointerClientY = e.clientY;
        pointerKnown = true;
        if (crystals.size === 0 && efforts.size === 0) return;

        // Check cached rects only (zero forced reflow)
        for (const entry of crystals.values()) {
          if (computePointerProximity(entry.rect).target > 0.002 || entry.proximity > 0.002) {
            wake();
            return;
          }
        }
        for (const entry of efforts.values()) {
          if (computePointerProximity(entry.rect).target > 0.002 || entry.proximity > 0.002) {
            wake();
            return;
          }
        }
      },
      { passive: true },
    );

    addListener(doc, 'pointerleave', () => {
      pointerKnown = false;
      if (crystals.size > 0 || efforts.size > 0) wake();
    });

    addListener(doc, 'visibilitychange', () => {
      if (doc.hidden) stopLoop();
    });
    addListener(win, 'blur', () => {
      pointerKnown = false;
      stopLoop();
    });
    addListener(win, 'focus', () => {
      if (!doc.hidden && isEnabled() && (efforts.size > 0 || menuCards.size > 0)) wake();
    });
    addListener(win, 'resize', () => syncAllRects(), { passive: true });
    addListener(win, 'scroll', () => syncAllRects(), { passive: true, capture: true });

    if (typeof win.MutationObserver === 'function' && doc.body) {
      const isOwnNode = (node) => {
        let cur = node;
        for (let i = 0; cur && i < 10; i += 1) {
          if (
            cur.hasAttribute?.('data-prism-crystal-overlay') ||
            cur.hasAttribute?.('data-prism-effort-overlay') ||
            cur.hasAttribute?.('data-prism-injected-effort-card') ||
            cur.hasAttribute?.('data-prism-effort-stop') ||
            cur.classList?.contains?.('dsh-prism-effort-stops') ||
            cur.hasAttribute?.('data-dsh-prism-vial') ||
            cur.hasAttribute?.('data-dsh-prism-vial-popover') ||
            cur.hasAttribute?.('data-dsh-prism-composer-halo') ||
            cur.hasAttribute?.('data-dsh-whale-companions') ||
            cur.hasAttribute?.('data-dsh-prism-decor-stage') ||
            cur.hasAttribute?.('data-dsh-whale-migration') ||
            cur.hasAttribute?.('data-dsh-prism-dock') ||
            cur.hasAttribute?.('data-dsh-pets-dock') ||
            cur.hasAttribute?.('data-prism-settings') ||
            cur.hasAttribute?.('data-dsh-prism-layer') ||
            cur.hasAttribute?.('data-ag-owned') ||
            cur.hasAttribute?.('data-dsh-pet')
          ) {
            return true;
          }
          const cls = typeof cur.className === 'string' ? cur.className : '';
          if (
            cls &&
            /(?:^|\s)(?:dsh-pet-|dsh-prism-(?:companion|decor|dock|settings|effort|crystal)|ag-v2-|ag-cs-)/.test(cls)
          ) {
            return true;
          }
          cur = cur.parentNode || cur.parentElement || null;
        }
        return Boolean(node?.closest?.('[data-dsh-prism-vial]'));
      };

      mutationObserver = new win.MutationObserver((mutations) => {
        for (const m of mutations) {
          if (isOwnNode(m.target)) continue;
          if (m.type === 'childList') {
            const touched = [...(m.addedNodes || []), ...(m.removedNodes || [])];
            if (touched.length > 0 && touched.every(isOwnNode)) continue;
          }
          scheduleDiscovery();
          return;
        }
      });
      mutationObserver.observe(doc.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['data-effort', 'data-active', 'aria-pressed', 'aria-selected', 'class'],
      });
    }
  }

  function refreshTargets() {
    if (disposed) return;
    if (!isEnabled()) {
      stopLoop();
      detachAll();
      return;
    }
    discoverTargets();
    const theme = getThemeParams();
    for (const entry of crystals.values()) renderCrystalEntry(entry, theme);
    for (const entry of efforts.values()) renderEffortEntry(entry, theme);
    for (const entry of menuCards.values()) renderMenuEffortCard(entry, theme);
    if (theme.intensity > 0.001 && (efforts.size > 0 || menuCards.size > 0)) {
      wake();
    }
  }

  function update() {
    if (disposed) return;
    if (!isEnabled()) {
      stopLoop();
      detachAll();
      return;
    }
    refreshTargets();
  }

  const unsubscribe =
    typeof configStore?.subscribe === 'function' ? configStore.subscribe(() => update()) : () => {};

  mountHostListeners();
  if (isEnabled()) {
    discoverTargets();
    if (efforts.size > 0 || menuCards.size > 0) {
      wake();
    }
  }

  function getStats() {
    let rendererKind = 'none';
    for (const entry of crystals.values()) {
      if (entry.renderer?.kind) {
        rendererKind = entry.renderer.kind;
        break;
      }
    }
    if (rendererKind === 'none' && efforts.size > 0) {
      rendererKind = '2d';
    }
    return {
      crystalCount: crystals.size,
      effortCount: efforts.size,
      activeLoops: rafId !== null ? 1 : 0,
      sleeping,
      renderer: rendererKind,
      mounted: crystals.size > 0 || efforts.size > 0,
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    stopLoop();
    unsubscribe();
    if (mutationTimer !== null && win && typeof win.clearTimeout === 'function') {
      win.clearTimeout(mutationTimer);
      mutationTimer = null;
    }
    if (mutationObserver) {
      mutationObserver.disconnect();
      mutationObserver = null;
    }
    while (cleanups.length > 0) {
      cleanups.pop()();
    }
    detachAll();
    if (styleEl) {
      styleEl.remove?.();
      styleEl = null;
    }
  }

  return {
    update,
    refreshTargets,
    dispose,
    getStats,
  };
}
