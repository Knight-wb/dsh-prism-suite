import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createConfigStore } from '../src/core/config.js';
import {
  COMPANION_IDS,
  COMPANION_SPRITES,
  COMPANION_META,
  COMPANION_STYLE_ID,
  KONAMI_SEQUENCE,
  SESSION_EVENT_TYPES,
  STAGE_HEIGHT,
  STAGE_BOTTOM_OVERLAP,
  RAINBOW_DURATION,
  STACK_HOLD_DURATION_S,
  createCompanionRig,
  mountWhaleCompanions,
  isForeignPetElement,
  EMOTION_IDS,
  SKIT_IDS,
} from '../src/engines/whale-companions.js';
import {
  resolveSeasonalTheme,
  DECOR_STYLE_IDS,
  getDecorLayoutTier,
  getInteractiveZones,
  createSeasonalDecorState,
  renderSeasonalDecorBack,
  renderSeasonalDecorFront,
} from '../src/engines/seasonal-decor.js';
import {
  PROP_IDS,
  drawActorProp,
  drawEmotionBadge,
  drawPaperPlane,
} from '../src/engines/companion-props.js';
import {
  resolveCompanionPalette,
  getTimeGreetingPool,
  COMPANION_QUOTES,
} from '../src/engines/pixel-companions-art.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function makeDeterministicRng(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function createFakeDom() {
  const docListeners = new Map();
  const winListeners = new Map();
  let rafSeq = 1;
  const rafQueue = new Map();

  function makeEl(tagName = 'div') {
    const attrs = new Map();
    const classes = new Set();
    const children = [];
    const listeners = new Map();
    const rect = { left: 260, top: 560, width: 640, height: 110 };
    const el = {
      tagName: tagName.toUpperCase(),
      nodeType: 1,
      id: '',
      isConnected: true,
      parentNode: null,
      children,
      style: {},
      textContent: '',
      _setRect(next) {
        Object.assign(rect, next);
      },
      getBoundingClientRect() {
        return { ...rect, right: rect.left + rect.width, bottom: rect.top + rect.height };
      },
      get className() {
        return [...classes].join(' ');
      },
      set className(val) {
        classes.clear();
        String(val || '').split(/\s+/).filter(Boolean).forEach((c) => classes.add(c));
      },
      classList: {
        contains: (c) => classes.has(c),
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
      },
      getAttribute(k) {
        if (k === 'class') return el.className;
        if (k === 'id') return el.id || null;
        return attrs.has(k) ? attrs.get(k) : null;
      },
      setAttribute(k, v) {
        if (k === 'class') {
          el.className = v;
          return;
        }
        if (k === 'id') {
          el.id = String(v);
          return;
        }
        attrs.set(k, String(v));
      },
      hasAttribute(k) {
        if (k === 'id') return Boolean(el.id);
        return attrs.has(k);
      },
      removeAttribute(k) {
        attrs.delete(k);
      },
      appendChild(child) {
        child.parentNode = el;
        child.isConnected = true;
        children.push(child);
        return child;
      },
      removeChild(child) {
        const idx = children.indexOf(child);
        if (idx >= 0) {
          children.splice(idx, 1);
          child.parentNode = null;
          child.isConnected = false;
        }
        return child;
      },
      remove() {
        if (el.parentNode) el.parentNode.removeChild(el);
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        listeners.get(type)?.delete(fn);
      },
      dispatchEvent(evt) {
        for (const fn of listeners.get(evt.type) ?? []) fn(evt);
      },
      querySelector(sel) {
        return el.querySelectorAll(sel)[0] ?? null;
      },
      querySelectorAll(sel) {
        const parts = sel.split(',').map((p) => p.trim()).filter(Boolean);
        const out = [];
        const matchOne = (node, s) => {
          if (s.startsWith('.')) return node.classList?.contains(s.slice(1));
          const am = /^\[([^=\]]+)(?:="([^"]*)")?\]$/.exec(s);
          if (am) {
            if (!node.hasAttribute?.(am[1])) return false;
            return am[2] === undefined ? true : node.getAttribute(am[1]) === am[2];
          }
          return false;
        };
        const walk = (node) => {
          for (const child of node.children ?? []) {
            if (parts.some((p) => matchOne(child, p))) out.push(child);
            walk(child);
          }
        };
        walk(el);
        return out;
      },
      closest() {
        return null;
      },
      getContext() {
        return null;
      },
      setPointerCapture() {},
      releasePointerCapture() {},
    };
    return el;
  }

  const documentElement = makeEl('html');
  const head = makeEl('head');
  const body = makeEl('body');
  documentElement.appendChild(head);
  documentElement.appendChild(body);

  const doc = {
    documentElement,
    head,
    body,
    createElement(tag) {
      const node = makeEl(tag);
      node.ownerDocument = doc;
      return node;
    },
    getElementById(id) {
      const stack = [documentElement];
      while (stack.length > 0) {
        const n = stack.shift();
        if (n.id === id) return n;
        if (n.children) stack.push(...n.children);
      }
      return null;
    },
    querySelector: (s) => documentElement.querySelector(s),
    querySelectorAll: (s) => documentElement.querySelectorAll(s),
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      docListeners.get(type)?.delete(fn);
    },
    dispatchEvent(evt) {
      for (const fn of docListeners.get(evt.type) ?? []) fn(evt);
    },
  };

  const win = {
    devicePixelRatio: 1,
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, new Set());
      winListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      winListeners.get(type)?.delete(fn);
    },
    dispatchEvent(evt) {
      for (const fn of winListeners.get(evt.type) ?? []) fn(evt);
    },
    requestAnimationFrame(cb) {
      const id = rafSeq++;
      rafQueue.set(id, cb);
      return id;
    },
    cancelAnimationFrame(id) {
      rafQueue.delete(id);
    },
    setTimeout,
    clearTimeout,
    matchMedia: () => ({ matches: false }),
    getComputedStyle: () => ({ display: 'block', visibility: 'visible', backgroundColor: 'rgba(16,18,24,1)' }),
  };

  return {
    doc,
    win,
    body,
    head,
    makeEl,
    docListenerCount: () => [...docListeners.values()].reduce((n, s) => n + s.size, 0),
    winListenerCount: () => [...winListeners.values()].reduce((n, s) => n + s.size, 0),
  };
}

test('roster has exactly whale-chan, coral-crab, mini-whale, and mini-crab with valid original pixel matrices', () => {
  assert.deepEqual([...COMPANION_IDS], ['whale-chan', 'coral-crab', 'mini-whale', 'mini-crab']);

  for (const id of COMPANION_IDS) {
    const meta = COMPANION_META[id];
    const sprite = COMPANION_SPRITES[id];
    assert.ok(meta && sprite, `missing meta/sprite for ${id}`);
    assert.equal(meta.pixelScale, 3, `${id} uses crisp 3px pixel grid`);
    const pal = resolveCompanionPalette(id, 'default', true);

    for (const [stateName, frames] of Object.entries(sprite.frames)) {
      assert.ok(Array.isArray(frames) && frames.length >= 1, `${id}.${stateName} needs >=1 frame`);
      for (const matrix of frames) {
        assert.equal(matrix.length, meta.height, `${id}.${stateName} height mismatch`);
        for (const row of matrix) {
          assert.equal(row.length, meta.width, `${id}.${stateName} row width mismatch`);
          for (const ch of row) {
            if (ch === '.' || ch === ' ') continue;
            assert.ok(pal[ch], `${id}.${stateName} uses undefined palette key '${ch}'`);
          }
        }
      }
    }
  }
});

test('time-of-day greetings cover night owl and morning windows', () => {
  assert.equal(getTimeGreetingPool(2), COMPANION_QUOTES.nightOwl);
  assert.equal(getTimeGreetingPool(23), COMPANION_QUOTES.nightOwl);
  assert.equal(getTimeGreetingPool(7), COMPANION_QUOTES.morning);
  assert.equal(getTimeGreetingPool(14), null);
});

test('rig supports poke, rapid-click zoomies combo, double-click special tricks, flight, rainbow, stack tower, sleep toggle, and Konami carnival', () => {
  const rig = createCompanionRig({ railWidth: 640, rng: makeDeterministicRng(42), getHour: () => 2 });

  // Single poke triggers spout/hop + particles
  rig.poke('whale-chan', 1000);
  let whale = rig.getSnapshot().actors.find((a) => a.id === 'whale-chan');
  assert.equal(whale.state, 'spout');
  assert.ok(whale.vy < 0);
  assert.ok(rig.getParticles().length > 0);

  // Double-click triggers signature flight trick on whale-chan
  rig.poke('whale-chan', 1150);
  whale = rig.getSnapshot().actors.find((a) => a.id === 'whale-chan');
  assert.equal(whale.state, 'fly');

  // Rapid 3-click combo triggers 3-stage smooth dash on coral-crab (charge -> burst -> brake -> idle)
  for (let i = 0; i < 3; i += 1) {
    rig.poke('coral-crab', 5000 + i * 380);
  }
  let crab = rig.getSnapshot().actors.find((a) => a.id === 'coral-crab');
  assert.equal(crab.state, 'run');
  assert.equal(crab.dashPhase, 'charge');
  for (let i = 0; i < 32; i += 1) rig.step(1 / 60);
  crab = rig.getSnapshot().actors.find((a) => a.id === 'coral-crab');
  assert.equal(crab.dashPhase, 'burst');
  assert.ok(Math.abs(crab.vx) >= 180, `burst dash should reach high speed, got ${crab.vx}`);
  for (let i = 0; i < 70; i += 1) rig.step(1 / 60);
  crab = rig.getSnapshot().actors.find((a) => a.id === 'coral-crab');
  assert.ok(crab.dashPhase === 'brake' || crab.dashPhase === '', `expected brake or idle, got ${crab.dashPhase}`);

  // Group flight lifts all 4 actors off the rail
  rig.triggerFlight();
  assert.ok(rig.getSnapshot().actors.every((a) => a.state === 'fly'));

  // Stack tower forms rock-solid 4-tall tower lasting 35s until unstacked
  rig.triggerStackTower();
  const stackSnap = rig.getSnapshot();
  assert.equal(stackSnap.maxStackHeight, 4);
  assert.equal(stackSnap.rainbowTimer, RAINBOW_DURATION);
  assert.ok(STACK_HOLD_DURATION_S >= 30);
  for (let i = 0; i < 600; i += 1) rig.step(1 / 60); // 10 seconds later
  const ridersAfter10s = rig.getSnapshot().actors.filter((a) => a.riderOf);
  assert.equal(ridersAfter10s.length, 3, 'all 3 riders should stay stacked after 10 seconds');
  assert.equal(rig.triggerUnstack(), true);
  assert.equal(rig.getSnapshot().actors.filter((a) => a.riderOf).length, 0);

  // Sleep toggle puts all 4 to sleep, second toggle wakes them with night-owl greeting
  assert.equal(rig.triggerSleepToggle(), true);
  assert.ok(rig.getSnapshot().actors.every((a) => a.sleepMode && a.state === 'sleep'));
  assert.equal(rig.triggerSleepToggle(), false);
  assert.ok(rig.getSnapshot().actors.every((a) => !a.sleepMode));
  assert.ok(
    COMPANION_QUOTES.nightOwl.includes(rig.getSnapshot().actors[0].quote),
    'waking at 02:00 should display a night-owl greeting',
  );

  // Konami code unlocks Prism Carnival!
  let triggered = false;
  for (const key of KONAMI_SEQUENCE) {
    if (rig.onKeyInput(key)) triggered = true;
  }
  assert.equal(triggered, true);
  assert.ok(rig.getSnapshot().carnivalTimer > 0);
  assert.ok(rig.getSnapshot().rainbowTimer > 0);
});

test('rig supports drag-and-fling dizzy stars, wall bounce, and typing reactions', () => {
  const rig = createCompanionRig({ railWidth: 420, rng: makeDeterministicRng(9) });
  rig.beginDrag('coral-crab', 200, 120);
  rig.moveDrag('coral-crab', 380, 90, 0.016);
  rig.endDrag('coral-crab');
  const crab = rig.getSnapshot().actors.find((a) => a.id === 'coral-crab');
  assert.equal(crab.state, 'dizzy');

  // Step physics forward and confirm everything stays inside bounds
  for (let i = 0; i < 60; i += 1) rig.step(1 / 60);
  for (const a of rig.getSnapshot().actors) {
    assert.ok(a.x >= a.w * 0.5 && a.x <= 420 - a.w * 0.5);
    assert.ok(Number.isFinite(a.y));
  }

  rig.onTypingActivity(9000);
  assert.ok(rig.getParticles().length > 0);
});

test('mountWhaleCompanions mounts 4 clickable opaque companions above aurora, zero AGY class leakage, and disposes cleanly', () => {
  const env = createFakeDom();
  const card = env.makeEl('div');
  card.setAttribute('data-composer-card', 'true');
  card._setRect({ left: 260, top: 560, width: 640, height: 110 });
  env.body.appendChild(card);

  const store = createConfigStore({ storage: null, doc: env.doc, win: env.win });
  const handle = mountWhaleCompanions(store, { doc: env.doc, win: env.win });

  const stage = env.body.children.find((el) => el.getAttribute('data-dsh-whale-companions') === 'stage');
  assert.ok(stage, 'stage must mount');
  assert.equal(stage.style.pointerEvents, 'none');
  assert.equal(stage.style.zIndex, '24');
  assert.equal(stage.style.top, `${560 - (STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP)}px`);
  assert.equal(stage.style.height, `${STAGE_HEIGHT}px`);
  assert.equal(stage.hasAttribute('data-ag-mascot-sb-yield'), false);

  const actors = stage.children.filter((el) => el.classList?.contains('dsh-prism-companion-actor'));
  assert.equal(actors.length, 4);
  assert.deepEqual(
    actors.map((a) => a.getAttribute('data-companion-id')),
    ['whale-chan', 'coral-crab', 'mini-whale', 'mini-crab'],
  );

  const styleEl = env.doc.getElementById(COMPANION_STYLE_ID);
  assert.ok(styleEl, 'MIT companion stylesheet must be mounted');
  assert.match(styleEl.textContent, /\.dsh-prism-companion-actor\s*\{[^}]*pointer-events:\s*auto/);
  assert.equal(styleEl.textContent.includes('ag-v2-'), false);

  // Silent preset hides stage
  store.applyPreset('silent');
  assert.equal(stage.style.display, 'none');
  store.applyPreset('full');
  assert.equal(stage.style.display, 'block');

  handle.dispose();
  assert.equal(env.doc.getElementById(COMPANION_STYLE_ID), null);
  assert.equal(env.docListenerCount(), 0);
  assert.equal(env.winListenerCount(), 0);
});

test('whales have smooth continuous rounded belly with zero separated legs', () => {
  for (const id of ['whale-chan', 'mini-whale']) {
    const sprite = COMPANION_SPRITES[id];
    for (const [stateName, frames] of Object.entries(sprite.frames)) {
      if (stateName === 'fly') continue;
      for (const matrix of frames) {
        const bottomFilledRow = [...matrix].reverse().find((r) => /[bslw]/.test(r));
        assert.ok(bottomFilledRow, `${id}.${stateName} must have body row`);
        const bodyRuns = bottomFilledRow.match(/[bslw]+/g) || [];
        assert.equal(bodyRuns.length, 1, `${id}.${stateName} bottom row '${bottomFilledRow}' must be continuous (no legs)`);
      }
    }
  }
});

test('all 12 session lifecycle events and new tricks (conga, highFive, bubbleRing, somersault) execute cleanly', () => {
  const rig = createCompanionRig({ railWidth: 640, rng: makeDeterministicRng(77) });
  for (const ev of SESSION_EVENT_TYPES) {
    assert.equal(rig.notifySessionEvent(ev), true, `event ${ev} should be handled`);
    rig.step(1 / 60);
    assert.equal(rig.getSnapshot().lastSessionEvent, ev);
  }
  rig.triggerConga();
  assert.ok(rig.getSnapshot().congaTimer > 0);
  rig.triggerHighFive();
  assert.ok(rig.getParticles().some((p) => p.kind === 'ring'));
  rig.triggerBubbleRing('whale-chan');
  rig.triggerSomersault('coral-crab');
  assert.ok(rig.getSnapshot().actors.find((a) => a.id === 'coral-crab').rotDeg > 0);
});

test('seasonal decor resolves auto festival dates and steps christmas/newyear/spring states cleanly', () => {
  assert.equal(resolveSeasonalTheme('auto', new Date(2026, 11, 20)), 'christmas');
  assert.equal(resolveSeasonalTheme('auto', new Date(2027, 0, 1)), 'newyear');
  assert.equal(resolveSeasonalTheme('auto', new Date(2027, 1, 6)), 'spring');
  assert.equal(resolveSeasonalTheme('auto', new Date(2026, 6, 10)), 'off');
  assert.equal(resolveSeasonalTheme('spring', new Date(2026, 6, 10)), 'spring');

  const decor = createSeasonalDecorState({ width: 640, height: 136, rng: makeDeterministicRng(5) });
  decor.step(0.05, 'christmas', false);
  for (let i = 0; i < 25; i += 1) decor.step(0.05, 'newyear', false);
  assert.ok(decor.fireworks.length >= 1, 'newyear decor spawns fireworks');
  decor.step(0.05, 'spring', false);
  assert.ok(decor.petals.length > 0);
});

test('all 2 decor styles (retro removed), interactive corner zones, and action props operate cleanly', () => {
  assert.deepEqual([...DECOR_STYLE_IDS], ['pixel', 'painted']);
  assert.ok(PROP_IDS.includes('parachute') && PROP_IDS.includes('jetpack') && PROP_IDS.includes('mug'));
  assert.equal(PROP_IDS.includes('lifering'), false);
  assert.equal(PROP_IDS.includes('umbrella'), false);
  assert.equal(PROP_IDS.includes('magnifier'), false);

  // Responsive 3-tier layout checks
  assert.equal(getDecorLayoutTier(640).tier, 'wide');
  assert.equal(getDecorLayoutTier(420).tier, 'medium');
  assert.equal(getDecorLayoutTier(280).tier, 'narrow');
  assert.equal(getInteractiveZones(280, 128, 'christmas').length, 0);

  const decor = createSeasonalDecorState({ width: 640, height: 136, rng: makeDeterministicRng(11) });
  const floorY = 128;

  // Test interactive zones hit detection for every festival
  for (const theme of ['christmas', 'newyear', 'spring']) {
    const zones = getInteractiveZones(640, floorY, theme);
    assert.equal(zones.length, 2, `${theme} should define 2 corner interactive zones`);
    for (const z of zones) {
      const hit = decor.interactAt(z.x + z.w * 0.5, z.y + z.h * 0.5, theme);
      assert.equal(hit, z.id, `${theme} zone ${z.id} should respond to click`);
    }
    decor.step(0.05, theme, false);
  }
  assert.ok(decor.fx.treeShake > 0);
  assert.ok(decor.fx.snowmanHop > 0);
  assert.ok(decor.fx.clockGlow > 0);
  assert.ok(decor.fx.balloonBounce > 0);
  assert.ok(decor.fx.lanternSwing > 0);
  assert.ok(decor.fx.firecrackerTimer > 0);

  // Verify Canvas2D calls don't throw even on a minimal mock context
  const noop = () => {};
  const minCtx = {
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    fillRect: noop,
    strokeRect: noop,
    clearRect: noop,
    fillText: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
  };
  for (const theme of ['christmas', 'newyear', 'spring']) {
    for (const style of DECOR_STYLE_IDS) {
      assert.doesNotThrow(() => renderSeasonalDecorBack(minCtx, decor, 640, STAGE_HEIGHT, floorY, theme, true, style));
      assert.doesNotThrow(() => renderSeasonalDecorFront(minCtx, decor, theme, true, style, { width: 640, height: STAGE_HEIGHT, floorY }));
    }
  }
  const sampleActor = { id: 'coral-crab', role: 'main', w: 48, h: 33, animPhase: 0 };
  for (const prop of PROP_IDS) {
    assert.doesNotThrow(() => drawActorProp(minCtx, sampleActor, prop, 'spring', 1.2));
  }
  assert.doesNotThrow(() => drawPaperPlane(minCtx, { x: 100, y: 40, vx: 120, vy: -10, life: 1, maxLife: 2 }));
});

test('gentle high drop deploys parachute with soft glide, composer-send launches paper plane, and setDemoProp maps activeProp', () => {
  const rig = createCompanionRig({ railWidth: 640, rng: makeDeterministicRng(23) });
  // Lift coral-crab gently high above the floor and release slowly
  rig.beginDrag('coral-crab', 320, 100);
  rig.moveDrag('coral-crab', 320, 36, 0.25);
  rig.endDrag('coral-crab');
  let crab = rig.getSnapshot().actors.find((a) => a.id === 'coral-crab');
  assert.equal(crab.parachuting, true, 'gentle high drop should deploy parachute');
  assert.equal(crab.activeProp, 'parachute');

  // Step during glide and confirm fall velocity is softly capped
  for (let i = 0; i < 20; i += 1) rig.step(1 / 60);
  crab = rig.getSnapshot().actors.find((a) => a.id === 'coral-crab');
  assert.ok(crab.vy <= 55, `parachute descent must be softly capped, got ${crab.vy}`);

  // Step until touchdown and confirm canopy furls cleanly
  for (let i = 0; i < 240; i += 1) rig.step(1 / 60);
  crab = rig.getSnapshot().actors.find((a) => a.id === 'coral-crab');
  assert.equal(crab.parachuting, false, 'parachute should furl on landing');
  assert.equal(crab.grounded, true);

  // composer-send launches a paper airplane projectile
  rig.notifySessionEvent('composer-send');
  assert.ok(rig.getSnapshot().paperPlaneCount >= 1, 'composer-send should launch a paper airplane');

  // setDemoProp sets prop override cleanly
  assert.equal(rig.setDemoProp('shades', 3.0, 'whale-chan'), true);
  assert.equal(rig.getSnapshot().actors.find((a) => a.id === 'whale-chan').activeProp, 'shades');
  assert.equal(rig.setDemoProp('none'), true);
  assert.equal(rig.getSnapshot().actors.find((a) => a.id === 'whale-chan').activeProp, '');

  // triggerParachute works directly
  assert.equal(rig.triggerParachute('whale-chan'), true);
  assert.equal(rig.getSnapshot().actors.find((a) => a.id === 'whale-chan').parachuting, true);
});

test('narrow squeeze hides minis, single-stage migration moves pets to focused composer cleanly', () => {
  const env = createFakeDom();
  const mainCard = env.makeEl('div');
  mainCard.setAttribute('data-composer-card', 'true');
  mainCard._setRect({ left: 100, top: 560, width: 280, height: 100 });
  env.body.appendChild(mainCard);

  const sideCard = env.makeEl('div');
  sideCard.setAttribute('data-composer-card', 'true');
  sideCard._setRect({ left: 680, top: 520, width: 420, height: 100 });
  env.body.appendChild(sideCard);

  const store = createConfigStore({ storage: null, doc: env.doc, win: env.win });
  const handle = mountWhaleCompanions(store, { doc: env.doc, win: env.win });

  const stages = env.body.children.filter((el) => el.getAttribute('data-dsh-whale-companions') === 'stage');
  assert.equal(stages.length, 1, 'must mount exactly one stage even with two composers');
  assert.equal(stages[0].getAttribute('data-layout-tier'), 'narrow');
  const miniWhaleBtn = stages[0].children.find((el) => el.getAttribute?.('data-companion-id') === 'mini-whale');
  assert.equal(miniWhaleBtn.style.display, 'none', 'mini pets must hide on narrow composer (<340px)');

  assert.equal(handle.migrateToComposer(sideCard), true);
  assert.equal(stages[0].getAttribute('data-layout-tier'), 'medium');
  assert.equal(miniWhaleBtn.style.display, '', 'mini pets reappear on medium composer (340-519px)');
  assert.equal(env.body.children.filter((el) => el.getAttribute('data-dsh-whale-companions') === 'stage').length, 1);

  handle.dispose();
  assert.equal(env.docListenerCount(), 0);
  assert.equal(env.winListenerCount(), 0);
});

test('new-session hero phase hugs composer top edge, hides left corner decor, and keeps pets right of workspace bar', () => {
  const env = createFakeDom();
  const metaBar = env.makeEl('div');
  metaBar.setAttribute('data-dsh-prism-composer-meta', 'true');
  metaBar._setRect({ left: 260, top: 520, width: 640, height: 32 });
  env.body.appendChild(metaBar);

  const card = env.makeEl('div');
  card.setAttribute('data-composer-card', 'true');
  card._setRect({ left: 260, top: 560, width: 640, height: 110 });
  env.body.appendChild(card);

  const store = createConfigStore({ storage: null, doc: env.doc, win: env.win });
  store.set({ seasonalTheme: 'christmas' });
  const handle = mountWhaleCompanions(store, { doc: env.doc, win: env.win });

  const stage = env.body.children.find((el) => el.getAttribute('data-dsh-whale-companions') === 'stage');
  assert.equal(stage.getAttribute('data-hero-phase'), 'true');
  // Stage hugs composer top border directly (560 - (136 - 8) = 432px) with zero floating snowdrift gap
  assert.equal(stage.style.top, `${560 - (STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP)}px`);

  // Left corner decor (tree) must NOT be mounted on hero page; right (snowman) stays
  const zones = stage.children.filter((el) => el.hasAttribute?.('data-decor-zone'));
  assert.equal(zones.some((z) => z.getAttribute('data-decor-zone') === 'tree'), false);
  assert.equal(zones.some((z) => z.getAttribute('data-decor-zone') === 'snowman'), true);

  // All pets must stay cleanly on the right side away from the left workspace/mode bar
  const snap = handle.getLayoutSnapshot();
  assert.ok(snap.actors.every((a) => a.x >= snap.railWidth * 0.52), 'hero pets must stay right of workspace bar');

  handle.dispose();
});

test('big-on-small sky launch returns within 3-5 seconds wearing parachutes, and sequential stack builds exact 4-pet order', () => {
  const rig = createCompanionRig({ railWidth: 640, rng: makeDeterministicRng(31) });
  rig.setActorScale(1.4);
  rig.triggerStackTower();
  // Step 2.2s -> all 3 sequential hops (0.42s stagger + 0.36s dur) complete in exact order
  for (let i = 0; i < 132; i += 1) rig.step(1 / 60);
  const byId = Object.fromEntries(rig.getSnapshot().actors.map((a) => [a.id, a]));
  assert.equal(byId['whale-chan'].riderOf, null);
  assert.equal(byId['coral-crab'].riderOf, 'whale-chan');
  assert.equal(byId['mini-whale'].riderOf, 'coral-crab');
  assert.equal(byId['mini-crab'].riderOf, 'mini-whale');

  // Strict single-rider invariant: forcibly trying to duplicate riderOf gets auto-resolved cleanly (no 1-2-2 / 1-2-3-3!)
  const wA = rig.actors.find((a) => a.id === 'mini-whale');
  wA.riderOf = 'whale-chan';
  rig.step(1 / 60);
  const hosts = rig.getSnapshot().actors.map((a) => a.riderOf).filter(Boolean);
  assert.equal(new Set(hosts).size, hosts.length, `every stacked host must have at most 1 direct rider, got ${hosts}`);

  // Big pet riding flying small pet triggers sky launch returning in 3-5s with parachute
  const mini = rig.actors.find((a) => a.id === 'mini-whale');
  const big = rig.actors.find((a) => a.id === 'whale-chan');
  const crab = rig.actors.find((a) => a.id === 'coral-crab');
  rig.triggerUnstack();
  crab.x = 560;
  mini.flyTimer = 2.0;
  mini.x = 190;
  mini.y = 140;
  const headY = mini.y - mini.h * 1.4;
  big.x = 190;
  big.y = headY;
  rig.beginDrag('whale-chan', 190, headY);
  rig.moveDrag('whale-chan', 190, headY, 0.25);
  rig.endDrag('whale-chan');
  assert.equal(mini.skyLaunched, true, 'mini carrying big must sky-launch');
  assert.equal(big.skyLaunched, true, 'riding big pet must sky-launch together');
  assert.ok(mini.skyLaunchTimer >= 3.0 && mini.skyLaunchTimer <= 5.0, `skyLaunchTimer must be 3-5s, got ${mini.skyLaunchTimer}`);

  // Step 5.0s -> both should have returned wearing parachutes
  for (let i = 0; i < 300; i += 1) rig.step(1 / 60);
  assert.equal(mini.skyLaunched, false);
  assert.equal(big.skyLaunched, false);
  assert.equal(mini.parachuting || mini.grounded, true);
  assert.equal(big.parachuting || big.grounded, true);
});

test('v1.3.0: two-phase run-up mount leap, 5 emotions, 5 funny skits & dsh-pet avoidance', () => {
  const rig = createCompanionRig({ railWidth: 680, rng: () => 0.5 });
  const whale = rig.actors.find((a) => a.id === 'whale-chan');
  const mini = rig.actors.find((a) => a.id === 'mini-whale');

  // Non-teleport mount approach: mini starts far away, runs toward whale, leaps, then locks riderOf
  whale.x = 180;
  mini.x = 460;
  const started = rig.startMountApproach(mini, whale, 20);
  assert.equal(started, true);
  assert.equal(mini.riderOf, null, 'must NOT teleport onto host immediately');
  assert.equal(mini.mountIntent?.phase, 'approach');

  let sawLeap = false;
  for (let i = 0; i < 240; i += 1) {
    rig.step(1 / 60);
    if (mini.mountIntent?.phase === 'leap') sawLeap = true;
    if (mini.riderOf === whale.id) break;
  }
  assert.equal(sawLeap, true, 'mini must pass through leap arc before riding host');
  assert.equal(mini.riderOf, whale.id, 'mini must land cleanly on whale-chan');

  // All 5 emotions execute cleanly
  for (const emo of EMOTION_IDS) {
    assert.equal(rig.triggerEmotion(emo, 'coral-crab'), true);
    assert.equal(rig.getSnapshot().actors.find((a) => a.id === 'coral-crab').emotion, emo);
    rig.step(0.05);
  }

  // All 5 skits execute and advance cleanly without throwing
  for (const skit of SKIT_IDS) {
    assert.equal(rig.triggerSkit(skit), true);
    for (let i = 0; i < 60; i += 1) rig.step(1 / 60);
  }

  // dsh-pet exclusion & avoid-zone steering
  assert.equal(
    isForeignPetElement({
      className: 'pet-chat-composer',
      closest: (sel) => (sel.includes('pet-chat-composer') ? {} : null),
    }),
    true,
  );
  assert.equal(
    isForeignPetElement({
      className: 'dsh-composer',
      hasAttribute: () => false,
      closest: () => null,
    }),
    false,
  );
  rig.triggerUnstack();
  rig.setAvoidZones([{ x0: 300, x1: 380 }]);
  const crab = rig.actors.find((a) => a.id === 'coral-crab');
  crab.x = 340;
  crab.grounded = true;
  crab.riderOf = null;
  rig.step(1 / 60);
  assert.ok(crab.x <= 300 || crab.x >= 380, `pet should steer out of dsh-pet avoid zone, got x=${crab.x}`);
});

test('v1.3.1 regressions: no destination-out decor cutout, corner props survive dsh-pet, bounded avoid steering, absolute unclipped actor canvas & zero phantom mutations', () => {
  // 1. Seasonal decor must NEVER use destination-out or hide corner props when avoidZones overlap
  const ops = [];
  let savedTransforms = 0;
  const noop = () => {};
  const spyCtx = {
    globalCompositeOperation: 'source-over',
    globalAlpha: 1,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'center',
    textBaseline: 'middle',
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    scale() {},
    fillRect() { ops.push(spyCtx.globalCompositeOperation); },
    strokeRect: noop,
    clearRect: noop,
    fillText: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    arc: noop,
    ellipse: noop,
    fill() { ops.push(spyCtx.globalCompositeOperation); },
    stroke: noop,
    createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }),
  };
  const decor = createSeasonalDecorState({ width: 640, height: STAGE_HEIGHT, rng: makeDeterministicRng(3) });
  for (const theme of ['christmas', 'newyear', 'spring']) {
    const opsNoAvoid = [];
    spyCtx.fillRect = () => { opsNoAvoid.push(spyCtx.globalCompositeOperation); };
    spyCtx.fill = () => { opsNoAvoid.push(spyCtx.globalCompositeOperation); };
    renderSeasonalDecorBack(spyCtx, decor, 640, STAGE_HEIGHT, STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP, theme, true, 'pixel');

    const opsWithAvoid = [];
    spyCtx.fillRect = () => { opsWithAvoid.push(spyCtx.globalCompositeOperation); };
    spyCtx.fill = () => { opsWithAvoid.push(spyCtx.globalCompositeOperation); };
    renderSeasonalDecorBack(spyCtx, decor, 640, STAGE_HEIGHT, STAGE_HEIGHT - STAGE_BOTTOM_OVERLAP, theme, true, 'pixel', {
      avoidZones: [{ x0: 0, x1: 640 }],
    });
    assert.equal(opsWithAvoid.includes('destination-out'), false, `${theme} must never punch destination-out holes into fxCanvas`);
    assert.equal(opsWithAvoid.length, opsNoAvoid.length, `${theme} corner decor and snow must stay intact when dsh-pet overlaps`);
  }

  // 2. Avoid-zone steering clamps strictly inside [minX, maxX] even when zone spans entire rail
  const rig = createCompanionRig({ railWidth: 420, rng: makeDeterministicRng(5) });
  rig.setActorScale(1.4);
  rig.setAvoidZones([{ x0: 0, x1: 420 }]);
  const whale = rig.actors.find((a) => a.id === 'whale-chan');
  whale.x = 200;
  whale.grounded = true;
  whale.riderOf = null;
  rig.step(1 / 60);
  const minBound = whale.w * 0.5 * 1.4 + 8;
  const maxBound = 420 - whale.w * 0.5 * 1.4 - 24;
  assert.ok(whale.x >= minBound - 0.5 && whale.x <= maxBound + 0.5, `whale must stay inside stage bounds, got x=${whale.x}`);

  // 3. Mounted stage uses overflow:visible + absolute canvas positioning + skips redundant setAttribute writes
  const env = createFakeDom();
  const card = env.makeEl('div');
  card.setAttribute('data-composer-card', 'true');
  card._setRect({ left: 260, top: 560, width: 640, height: 110 });
  env.body.appendChild(card);

  const dshPetRoot = env.makeEl('div');
  dshPetRoot.className = 'dsh-pet-root';
  dshPetRoot._setRect({ left: 250, top: 500, width: 462, height: 260 });
  const dshPetHit = env.makeEl('div');
  dshPetHit.className = 'dsh-pet-hit';
  dshPetHit._setRect({ left: 420, top: 540, width: 70, height: 80 });
  dshPetRoot.appendChild(dshPetHit);
  env.body.appendChild(dshPetRoot);

  const store = createConfigStore({ storage: null, doc: env.doc, win: env.win });
  store.set({ seasonalTheme: 'christmas' });
  const handle = mountWhaleCompanions(store, { doc: env.doc, win: env.win });

  const stage = env.body.children.find((el) => el.getAttribute('data-dsh-whale-companions') === 'stage');
  const styleEl = env.doc.getElementById(COMPANION_STYLE_ID);
  assert.match(styleEl.textContent, /overflow:\s*visible\s*!important/);
  assert.match(styleEl.textContent, /max-height:\s*none\s*!important/);
  assert.equal(styleEl.textContent.includes('.dsh-prism-companion-bubble {\n  position: absolute'), true);

  // Corner decor hitboxes stay mounted even while dsh-pet overlaps left corner
  const zones = stage.children.filter((el) => el.hasAttribute?.('data-decor-zone'));
  assert.equal(zones.some((z) => z.getAttribute('data-decor-zone') === 'tree'), true);
  assert.equal(zones.some((z) => z.getAttribute('data-decor-zone') === 'snowman'), true);

  // Actor canvas uses absolute left/top instead of negative margins
  const actorBtn = stage.children.find((el) => el.getAttribute?.('data-companion-id') === 'whale-chan');
  const actorCv = actorBtn.children.find((el) => el.tagName === 'CANVAS');
  assert.equal(actorCv.style.position, 'absolute');
  assert.equal(actorCv.style.left, '-32px');
  assert.equal(actorCv.style.top, '-74px');

  // Redundant setAttribute writes must NOT fire on repeated update calls
  let setAttrCalls = 0;
  const origSetAttr = actorBtn.setAttribute.bind(actorBtn);
  actorBtn.setAttribute = (k, v) => {
    setAttrCalls += 1;
    origSetAttr(k, v);
  };
  handle.update();
  assert.equal(setAttrCalls, 0, `expected 0 redundant setAttribute writes when state unchanged, got ${setAttrCalls}`);
  void savedTransforms;

  // doc.hidden pauses loop cleanly
  env.doc.hidden = true;
  handle.update();
  assert.equal(handle.getStats().active, true);
  env.doc.hidden = false;
  handle.dispose();
});

test('v1.3.2 regressions: drawEmotionBadge renders all 5 emotions (including tantrum safeScale) with balanced save/restore', () => {
  let depth = 0;
  const noop = () => {};
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'round',
    save() { depth += 1; },
    restore() { depth -= 1; },
    translate: noop,
    scale: noop,
    beginPath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    arc: noop,
    stroke: noop,
    fillRect: noop,
  };
  const rig = createCompanionRig({ railWidth: 640 });
  const whale = rig.actors.find((a) => a.id === 'whale-chan');
  for (const emotion of EMOTION_IDS) {
    assert.doesNotThrow(() => drawEmotionBadge(ctx, whale, emotion, 1.25), `emotion ${emotion} must not throw`);
    assert.equal(depth, 0, `emotion ${emotion} must balance save/restore`);
  }
});

test('repository source and built client bundle contain zero GPL AGY mascot code', () => {
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'src/engines/agy-mascot-rig.js')), false);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'src/engines/mascot-styles.js')), false);

  const bundlePath = path.join(ROOT_DIR, 'lib/client.js');
  if (fs.existsSync(bundlePath)) {
    const bundle = fs.readFileSync(bundlePath, 'utf8');
    for (const forbidden of [
      'agy-mascot-rig.js',
      'mascot-styles.js',
      'mountDualMascotStage',
      'ag-v2-mascot-actor',
      'ag-prism-habitat-light-css',
      'OFFICIAL_OPEN_REF',
    ]) {
      assert.equal(bundle.includes(forbidden), false, `lib/client.js must not contain ${forbidden}`);
    }
  }
});

test('v1.3.1: petSpeechBubble defaults to false and hides bubble DOM until toggled on', () => {
  const env = createFakeDom();
  const card = env.makeEl('div');
  card.setAttribute('data-composer-card', 'true');
  card._setRect({ left: 260, top: 560, width: 640, height: 110 });
  env.body.appendChild(card);
  const store = createConfigStore({ storage: null, doc: env.doc, win: env.win });
  assert.equal(store.get().petSpeechBubble, false);

  const handle = mountWhaleCompanions(store, { doc: env.doc, win: env.win });
  const stage = env.body.children.find((el) => el.getAttribute('data-dsh-whale-companions') === 'stage');
  const whaleBtn = stage.children.find((el) => el.getAttribute?.('data-companion-id') === 'whale-chan');
  const bubble = whaleBtn.children.find((el) => el.className === 'dsh-prism-companion-bubble');
  assert.ok(bubble, 'bubble node should exist for toggle');

  handle.poke('whale-chan');
  assert.equal(bubble.style.display, 'none', 'bubble must stay hidden when petSpeechBubble is false');
  assert.equal(bubble.getAttribute('data-visible'), 'false');

  store.set({ petSpeechBubble: true });
  handle.poke('whale-chan');
  assert.equal(bubble.style.display, '', 'bubble must show when petSpeechBubble is true');
  assert.equal(bubble.getAttribute('data-visible'), 'true');

  store.set({ petSpeechBubble: false });
  assert.equal(bubble.style.display, 'none', 'bubble must immediately hide when toggled back off');
  handle.dispose();
});
