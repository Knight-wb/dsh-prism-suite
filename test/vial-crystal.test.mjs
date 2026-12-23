import test from 'node:test';
import assert from 'node:assert/strict';

import { createConfigStore } from '../src/core/config.js';
import {
  PROXIMITY_ATTACK_SEC,
  PROXIMITY_RELEASE_SEC,
  STAR_COUNT,
  stepAsymmetricSmooth,
  generateStarfield,
  mountCrystalSlider,
} from '../src/engines/crystal-slider.js';

test('stepAsymmetricSmooth attacks faster than it releases and converges monotonically without overshoot', () => {
  assert.equal(PROXIMITY_ATTACK_SEC, 0.045);
  assert.equal(PROXIMITY_RELEASE_SEC, 0.28);

  const attackAfter50ms = stepAsymmetricSmooth(0, 1, 0.05);
  const releaseAfter50ms = stepAsymmetricSmooth(1, 0, 0.05);

  const attackDelta = attackAfter50ms - 0;
  const releaseDelta = 1 - releaseAfter50ms;

  assert.ok(
    attackDelta > releaseDelta * 2.5,
    `expected attack (${attackDelta}) to be substantially faster than release (${releaseDelta})`,
  );

  let cur = 0;
  for (let i = 0; i < 60; i += 1) {
    const next = stepAsymmetricSmooth(cur, 1, 1 / 60);
    assert.ok(next >= cur, `attack must be monotonic: ${cur} -> ${next}`);
    assert.ok(next <= 1, `attack must not overshoot 1: ${next}`);
    cur = next;
  }
  assert.ok(cur > 0.999, `attack should converge near 1, got ${cur}`);

  cur = 1;
  for (let i = 0; i < 180; i += 1) {
    const next = stepAsymmetricSmooth(cur, 0, 1 / 60);
    assert.ok(next <= cur, `release must be monotonic: ${cur} -> ${next}`);
    assert.ok(next >= 0, `release must not undershoot 0: ${next}`);
    cur = next;
  }
  assert.ok(cur < 0.002, `release should converge near 0, got ${cur}`);

  assert.equal(stepAsymmetricSmooth(0.4, 1, 0), 0.4);
  assert.equal(stepAsymmetricSmooth(0.4, 1, -0.1), 0.4);
  assert.equal(stepAsymmetricSmooth(0.4, 1, Number.NaN), 0.4);
});

test('generateStarfield returns 22 deterministic finite stars within expected ranges', () => {
  assert.equal(STAR_COUNT, 22);

  const starsA = generateStarfield(22);
  const starsB = generateStarfield();

  assert.equal(starsA.length, 22);
  assert.deepEqual(starsA, starsB, 'starfield must be 100% deterministic');

  const uniqueCoords = new Set();
  for (const star of starsA) {
    for (const key of ['u', 'v', 'size', 'brightness', 'twinklePhase', 'twinkleSpeed']) {
      assert.equal(typeof star[key], 'number', `${key} must be a number`);
      assert.ok(Number.isFinite(star[key]), `${key} must be finite`);
      assert.ok(star[key] >= 0 && star[key] <= 1, `${key}=${star[key]} must be in [0, 1]`);
    }
    assert.ok(star.size > 0, 'size must be > 0');
    assert.ok(star.brightness > 0, 'brightness must be > 0');
    assert.ok(star.twinkleSpeed > 0, 'twinkleSpeed must be > 0');
    uniqueCoords.add(`${star.u.toFixed(4)},${star.v.toFixed(4)}`);
  }

  assert.equal(uniqueCoords.size, 22, 'stars should have distinct coordinates');
  assert.equal(generateStarfield(0).length, 0);
  assert.equal(generateStarfield(5).length, 5);
});

test('mountCrystalSlider exposes full API and safely disposes in headless env', () => {
  const store = createConfigStore({ doc: null, win: null, storage: null });
  const slider = mountCrystalSlider(store, { doc: null, win: null });
  assert.equal(typeof slider.update, 'function');
  assert.equal(typeof slider.refreshTargets, 'function');
  assert.equal(typeof slider.dispose, 'function');
  assert.equal(typeof slider.getStats, 'function');

  slider.refreshTargets();
  slider.update();
  const sliderStats = slider.getStats();
  assert.equal(sliderStats.crystalCount, 0);
  assert.equal(sliderStats.effortCount, 0);
  slider.dispose();
});

function createFakeDom() {
  const allElements = [];

  function makeEl(tag = 'div') {
    const attrs = new Map();
    const classes = new Set();
    const listeners = new Map();
    const styleProps = new Map();
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      id: '',
      textContent: '',
      hidden: false,
      width: 0,
      height: 0,
      parentNode: null,
      children,
      isConnected: true,
      style: {
        position: '',
        display: '',
        left: '',
        top: '',
        right: '',
        bottom: '',
        width: '',
        background: '',
        setProperty(k, v) {
          styleProps.set(k, String(v));
        },
        getPropertyValue(k) {
          return styleProps.get(k) ?? '';
        },
      },
      classList: {
        add(...names) {
          names.forEach((n) => classes.add(n));
        },
        remove(...names) {
          names.forEach((n) => classes.delete(n));
        },
        contains(n) {
          return classes.has(n);
        },
      },
      get className() {
        return [...classes].join(' ');
      },
      set className(val) {
        classes.clear();
        String(val || '')
          .split(/\s+/)
          .filter(Boolean)
          .forEach((n) => classes.add(n));
      },
      get firstChild() {
        return children[0] ?? null;
      },
      getAttribute(k) {
        return attrs.has(k) ? attrs.get(k) : null;
      },
      setAttribute(k, v) {
        attrs.set(k, String(v));
        if (k === 'hidden') el.hidden = true;
      },
      removeAttribute(k) {
        attrs.delete(k);
        if (k === 'hidden') el.hidden = false;
      },
      hasAttribute(k) {
        if (k === 'hidden' && el.hidden === true) return true;
        return attrs.has(k);
      },
      appendChild(child) {
        child.parentNode = el;
        children.push(child);
        return child;
      },
      insertBefore(child, ref) {
        child.parentNode = el;
        const idx = children.indexOf(ref);
        if (idx >= 0) children.splice(idx, 0, child);
        else children.push(child);
        return child;
      },
      removeChild(child) {
        const idx = children.indexOf(child);
        if (idx >= 0) {
          children.splice(idx, 1);
          child.parentNode = null;
        }
        return child;
      },
      remove() {
        if (el.parentNode) el.parentNode.removeChild(el);
      },
      contains(target) {
        if (target === el) return true;
        return children.some((c) => c.contains(target));
      },
      closest(sel) {
        let cur = el;
        while (cur) {
          if (matchesSimpleSelector(cur, sel)) return cur;
          cur = cur.parentNode;
        }
        return null;
      },
      getBoundingClientRect() {
        return { left: 100, top: 200, right: 300, bottom: 240, width: 200, height: 40 };
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        listeners.get(type)?.delete(fn);
      },
      dispatchEvent(evt) {
        const set = listeners.get(evt.type);
        if (set) {
          for (const fn of [...set]) fn(evt);
        }
      },
      querySelector(sel) {
        return el.querySelectorAll(sel)[0] ?? null;
      },
      querySelectorAll(sel) {
        const out = [];
        const walk = (node) => {
          for (const child of node.children) {
            if (matchesSimpleSelector(child, sel)) out.push(child);
            walk(child);
          }
        };
        walk(el);
        return out;
      },
      getContext(kind) {
        if (kind === 'webgl2') return null;
        if (kind === '2d') {
          const grad = { addColorStop() {} };
          return {
            save() {},
            restore() {},
            clearRect() {},
            scale() {},
            beginPath() {},
            moveTo() {},
            lineTo() {},
            quadraticCurveTo() {},
            closePath() {},
            clip() {},
            fill() {},
            stroke() {},
            arc() {},
            fillRect() {},
            createLinearGradient: () => grad,
            createRadialGradient: () => grad,
          };
        }
        return null;
      },
    };
    allElements.push(el);
    return el;
  }

  function matchesSingleToken(el, token) {
    if (!el || !token) return false;
    const compound = token.match(/^([a-z]+)(\[.+\])$/i);
    if (compound) {
      return matchesSingleToken(el, compound[1]) && matchesSingleToken(el, compound[2]);
    }
    if (token.startsWith('[') && token.endsWith(']')) {
      const inner = token.slice(1, -1);
      const starIdx = inner.indexOf('*=');
      const eqIdx = inner.indexOf('=');
      if (starIdx !== -1) {
        const attr = inner.slice(0, starIdx).trim();
        const substr = inner.slice(starIdx + 2).trim().replace(/^["']|["']$/g, '');
        const actual = attr === 'class' ? el.className : el.getAttribute?.(attr);
        return typeof actual === 'string' && actual.includes(substr);
      }
      if (eqIdx === -1) {
        return Boolean(el.hasAttribute?.(inner.trim()));
      }
      const attr = inner.slice(0, eqIdx).trim();
      const expected = inner.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      return el.getAttribute?.(attr) === expected;
    }
    if (token.startsWith('.')) {
      const clsParts = token.slice(1).split('.').filter(Boolean);
      return clsParts.every((c) => el.classList?.contains(c));
    }
    if (token === 'button' || token === 'aside' || token === 'nav' || token === 'div' || token === 'span') {
      return el.tagName === token.toUpperCase();
    }
    return false;
  }

  function matchesSimpleSelector(el, selectorList) {
    const parts = selectorList.split(',').map((s) => s.trim()).filter(Boolean);
    for (const sel of parts) {
      if (sel.includes(' ')) {
        const tokens = sel.split(/\s+/).filter(Boolean);
        const leafToken = tokens[tokens.length - 1];
        if (!matchesSingleToken(el, leafToken)) continue;
        let cur = el.parentNode;
        let idx = tokens.length - 2;
        while (cur && idx >= 0) {
          if (matchesSingleToken(cur, tokens[idx])) {
            idx -= 1;
          }
          cur = cur.parentNode;
        }
        if (idx < 0) return true;
        continue;
      }
      if (matchesSingleToken(el, sel)) return true;
    }
    return false;
  }

  const head = makeEl('head');
  const body = makeEl('body');
  const docListeners = new Map();
  const doc = {
    head,
    body,
    title: '',
    hidden: false,
    createElement: makeEl,
    getElementById(id) {
      return allElements.find((e) => e.id === id && e.parentNode !== null) ?? null;
    },
    querySelectorAll(sel) {
      return body.querySelectorAll(sel);
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      docListeners.get(type)?.delete(fn);
    },
    dispatchEvent(evt) {
      const set = docListeners.get(evt.type);
      if (set) {
        for (const fn of [...set]) fn(evt);
      }
    },
  };

  const win = {
    innerWidth: 1280,
    innerHeight: 800,
    devicePixelRatio: 2,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    setInterval: () => 1,
    clearInterval() {},
    setTimeout: (fn) => {
      fn();
      return 1;
    },
    clearTimeout() {},
    getComputedStyle: () => ({ position: 'static', borderTopLeftRadius: '12px' }),
    addEventListener() {},
    removeEventListener() {},
  };

  return { doc, win, head, body };
}

function findElements(root, pred, out = []) {
  if (!root) return out;
  if (pred(root)) out.push(root);
  for (const c of root.children ?? []) {
    findElements(c, pred, out);
  }
  return out;
}

test('mountCrystalSlider falls back to 2D Canvas, handles interaction, and cleanly disposes', () => {
  const { doc, win, head, body } = createFakeDom();
  const store = createConfigStore({ doc, win, storage: null });

  const crystalHost = doc.createElement('div');
  crystalHost.setAttribute('data-prism-crystal', 'true');
  body.appendChild(crystalHost);

  const effortHost = doc.createElement('div');
  effortHost.setAttribute('data-prism-effort', 'true');
  body.appendChild(effortHost);

  let effortSelected = null;
  const slider = mountCrystalSlider(store, {
    doc,
    win,
    onEffortChange(level, idx) {
      effortSelected = { level, idx };
    },
  });

  assert.equal(slider.getStats().crystalCount, 1);
  assert.equal(slider.getStats().effortCount, 1);
  assert.equal(slider.getStats().renderer, '2d');

  const stopButtons = effortHost.querySelectorAll('button');
  assert.equal(stopButtons.length, 5);
  stopButtons[3].dispatchEvent({ type: 'click', stopPropagation() {} });
  assert.deepEqual(effortSelected, { level: 'High', idx: 3 });

  slider.dispose();

  assert.equal(head.children.length, 0, 'all injected <style> elements must be removed on dispose()');
  assert.equal(crystalHost.children.length, 0, 'crystal overlay canvas must be removed on dispose()');
  assert.equal(effortHost.children.length, 0, 'effort overlay and stops must be removed on dispose()');
  assert.equal(body.children.length, 2, 'only original host elements should remain in body');
});

test('v1.3.1: crystalSlider attaches animated shimmer to real DSH Default model trigger & injects effort submenu slider', () => {
  const { doc, win, body } = createFakeDom();
  let rafCount = 0;
  win.requestAnimationFrame = () => {
    rafCount += 1;
    return rafCount;
  };
  win.cancelAnimationFrame = () => {};

  const trigger = doc.createElement('button');
  trigger.setAttribute('aria-haspopup', 'menu');
  const modelSpan = doc.createElement('span');
  modelSpan.setAttribute('data-model-id', 'deepseek-flash');
  modelSpan.textContent = 'DeepSeek-V4.1-Flash-滚动最新';
  const effortSpan = doc.createElement('span');
  effortSpan.className = '_7KE1Ra_triggerEffort';
  effortSpan.textContent = 'Default';
  trigger.appendChild(modelSpan);
  trigger.appendChild(effortSpan);
  body.appendChild(trigger);

  const menu = doc.createElement('div');
  menu.setAttribute('role', 'menu');
  let clickedHigh = false;
  for (const [label, checked] of [['Low', false], ['Default', true], ['High', false], ['Max', false]]) {
    const opt = doc.createElement('button');
    opt.setAttribute('role', 'menuitemradio');
    opt.setAttribute('aria-checked', String(checked));
    opt.textContent = label;
    if (label === 'High') opt.click = () => { clickedHigh = true; };
    menu.appendChild(opt);
  }
  body.appendChild(menu);

  const store = createConfigStore({ doc, win, storage: null });
  const winListeners = new Map();
  win.addEventListener = (t, fn) => {
    if (!winListeners.has(t)) winListeners.set(t, new Set());
    winListeners.get(t).add(fn);
  };
  win.removeEventListener = (t, fn) => winListeners.get(t)?.delete(fn);
  const slider = mountCrystalSlider(store, { doc, win });
  assert.equal(slider.getStats().effortCount, 1, 'DSH real model trigger with Default effort must be detected');
  assert.equal(trigger.getAttribute('data-prism-effort-trigger'), 'true');
  assert.equal(trigger.getAttribute('data-prism-effort-tier'), '2', 'Default maps to tier 2');
  assert.ok(rafCount >= 1, 'flowing shimmer animation loop must wake immediately on mount');

  const injectedCard = findElements(menu, (n) => n.getAttribute?.('data-prism-injected-effort-card') === 'true')[0];
  assert.ok(injectedCard, 'full flowing effort slider card must be injected inside DSH effort submenu');
  const sliderTrack = findElements(injectedCard, (n) => n.getAttribute?.('role') === 'slider')[0];
  assert.ok(sliderTrack, 'injected card must contain interactive slider track');
  assert.equal(sliderTrack.getAttribute('aria-valuemax'), '3');

  sliderTrack.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 36, right: 300, bottom: 36 });
  sliderTrack.dispatchEvent({ type: 'pointerdown', clientX: 200, preventDefault() {}, stopPropagation() {} });
  for (const fn of winListeners.get('pointerup') || []) fn({ clientX: 200 });
  assert.equal(clickedHigh, true, 'releasing slider at High stop must click native High menuitemradio');
  slider.dispose();
  assert.equal(
    findElements(menu, (n) => n.getAttribute?.('data-prism-injected-effort-card') === 'true').length,
    0,
    'injected effort slider card must be removed on dispose()',
  );
  assert.equal(trigger.getAttribute('data-prism-effort-trigger'), null);
});
