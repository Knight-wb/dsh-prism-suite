import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createConfigStore } from '../src/core/config.js';
import { mountDomSettingsPanel } from '../src/ui/settings-panel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const settingsSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/ui/settings-panel.js'), 'utf8');
const dockSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/ui/prism-dock.js'), 'utf8');

function blockOf(css, selector) {
  const start = css.indexOf(`${selector} {`);
  assert.ok(start >= 0, `selector ${selector} must exist`);
  const end = css.indexOf('}', start);
  return css.slice(start, end + 1);
}

test('palette and segment buttons lock labels to a single line with ellipsis', () => {
  const seg = blockOf(settingsSrc, '.dsh-prism-seg-btn');
  assert.match(seg, /white-space:\s*nowrap;/, '.dsh-prism-seg-btn must not wrap');
  assert.match(seg, /overflow:\s*hidden;/);
  assert.match(seg, /text-overflow:\s*ellipsis;/);

  const palette = blockOf(settingsSrc, '.dsh-prism-palette-btn');
  assert.match(palette, /white-space:\s*nowrap;/, '.dsh-prism-palette-btn must not wrap');
  assert.match(palette, /overflow:\s*hidden;/);
  assert.match(palette, /text-overflow:\s*ellipsis;/);

  // Inner label spans carry the actual ellipsis, since the buttons are flex containers.
  for (const sel of ['.dsh-prism-seg-label', '.dsh-prism-palette-label', '.dsh-prism-seg-hint']) {
    const b = blockOf(settingsSrc, sel);
    assert.match(b, /white-space:\s*nowrap;/, `${sel} must not wrap`);
    assert.match(b, /text-overflow:\s*ellipsis;/, `${sel} must ellipsize`);
  }
});

test('density rhythm uses the shared 4px token scale in both settings and dock CSS', () => {
  for (const token of [
    '--psp-space-1: 4px;',
    '--psp-space-2: 8px;',
    '--psp-space-3: 12px;',
    '--psp-space-4: 16px;',
    '--psp-radius-sm: 8px;',
    '--psp-radius-md: 10px;',
    '--psp-radius-lg: 16px;',
    '--psp-font-md: 12px;',
  ]) {
    assert.ok(settingsSrc.includes(token), `settings CSS must define ${token}`);
  }

  // Controls consume the tokens rather than one-off pixel values.
  assert.match(blockOf(settingsSrc, '.dsh-prism-seg-btn'), /padding:\s*var\(--psp-space-2\)/);
  assert.match(blockOf(settingsSrc, '.dsh-prism-palette-btn'), /gap:\s*var\(--psp-space-2\)/);
  assert.match(blockOf(settingsSrc, '.dsh-prism-segment'), /gap:\s*var\(--psp-space-1\)/);
  assert.match(blockOf(settingsSrc, '.dsh-prism-section'), /gap:\s*var\(--psp-space-2\)/);
});

test('dock body exposes a container query anchor and narrow-width density rules', () => {
  assert.match(dockSrc, /\.dsh-prism-dock-body\s*\{[^}]*container-type:\s*inline-size;/);
  assert.match(dockSrc, /\.dsh-prism-dock-body\s*\{[^}]*container-name:\s*prism-dock;/);
  assert.match(settingsSrc, /@container\s+prism-dock\s*\(max-width:\s*460px\)/);
  assert.match(settingsSrc, /@container\s+prism-dock\s*\(max-width:\s*360px\)/);

  // Dock chrome keeps its width contract and open/close hooks.
  assert.match(dockSrc, /width:\s*min\(420px,\s*92vw\);/);
  assert.match(dockSrc, /min-width:\s*320px;/);
  assert.match(dockSrc, /dsh-obsidian-prism:dock-width:v1/);
  assert.match(dockSrc, /Math\.max\(320,\s*Math\.min\(620,/);
  assert.match(dockSrc, /dock\.setAttribute\('data-open', 'false'\)/);
  assert.match(dockSrc, /\.dsh-prism-dock\[data-open="false"\]/);
  assert.match(dockSrc, /if \(!e \|\| !e\.altKey \|\| !e\.shiftKey\) return;/);
  assert.match(dockSrc, /key !== 'p'/);
  assert.match(dockSrc, /keydown/);
  assert.match(dockSrc, /toggle\.addEventListener\('click', onToggle\)/);
  assert.match(dockSrc, /toggle\.style\.opacity = open \? '0' : '1'/);
  assert.equal(dockSrc.includes('top: 96px'), false, 'Prism button must never be hardcoded at top: 96px inside chat area');
  assert.match(dockSrc, /toggle-pos:v1/, 'floating toggle must persist dragged position');
  assert.match(dockSrc, /floatingToggle/, 'floating toggle must respect settings toggle');
  assert.match(dockSrc, /pointerdown/, 'floating toggle must support dragging');
  assert.match(dockSrc, /data-dsh-header-toolbar-item/);
  assert.equal(/RMvdesi|xzjhhh|Knight-wb/.test(dockSrc), false, 'dock footer must not duplicate author credits');
  assert.equal(dockSrc.includes('dsh-prism-dock-head-tag'), false, 'Dock capsule tag must be removed');
  assert.ok(dockSrc.includes('棱镜主题套件'), 'dock header must use 棱镜主题套件');
});

function createFakeElement(tagName = 'div') {
  const attrs = new Map();
  const classes = new Set();
  const children = [];
  let ownText = '';
  const el = {
    tagName: tagName.toUpperCase(),
    id: '',
    parentNode: null,
    children,
    style: {},
    get textContent() {
      if (children.length === 0) return ownText;
      return ownText + children.map((c) => c.textContent ?? '').join(' ');
    },
    set textContent(val) {
      ownText = String(val ?? '');
      children.length = 0;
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
    getAttribute(name) {
      if (name === 'class') return el.className;
      return attrs.has(name) ? attrs.get(name) : null;
    },
    setAttribute(name, value) {
      if (name === 'class') {
        el.className = value;
        return;
      }
      attrs.set(name, String(value));
    },
    appendChild(child) {
      child.parentNode = el;
      children.push(child);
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
  };
  return el;
}

function createFakeDom() {
  const documentElement = createFakeElement('html');
  const head = createFakeElement('head');
  const body = createFakeElement('body');
  documentElement.appendChild(head);
  documentElement.appendChild(body);
  const doc = {
    documentElement,
    head,
    body,
    createElement(tag) {
      const node = createFakeElement(tag);
      node.ownerDocument = doc;
      return node;
    },
    createTextNode(text) {
      return { nodeType: 3, parentNode: null, textContent: String(text ?? '') };
    },
    getElementById(id) {
      const stack = [documentElement];
      while (stack.length) {
        const node = stack.shift();
        if (node.id === id) return node;
        if (node.children) stack.push(...node.children);
      }
      return null;
    },
  };
  const win = {
    getComputedStyle() {
      return { backgroundColor: 'rgba(0, 0, 0, 0)' };
    },
    matchMedia(query) {
      return { matches: query.includes('dark') };
    },
  };
  return { doc, win };
}

function findAll(root, pred) {
  const hits = [];
  const walk = (n) => {
    if (pred(n)) hits.push(n);
    for (const c of n.children ?? []) walk(c);
  };
  walk(root);
  return hits;
}

test('settings panel DOM keeps every data-* hook and the 7 / 7 counter format', () => {
  const { doc, win } = createFakeDom();
  const container = doc.createElement('div');
  doc.body.appendChild(container);
  const store = createConfigStore({ storage: null, doc, win });

  const panel = mountDomSettingsPanel(container, store, () => ({
    summary: { backend: 'webgl2', fps: 0, sleeping: true },
  }));

  // Every setting group keeps its data-setting / data-value pair.
  const expectedSettings = {
    themeMode: ['auto', 'dark', 'light'],
    darkPalette: ['obsidian', 'warm'],
    lightPalette: ['crystal', 'alabaster'],
    accent: ['default', 'cobalt', 'iris', 'amber', 'mono'],
    preset: ['full', 'focus', 'silent'],
  };
  for (const [setting, values] of Object.entries(expectedSettings)) {
    for (const value of values) {
      const btn = findAll(
        container,
        (n) =>
          n.getAttribute?.('data-setting') === setting && n.getAttribute?.('data-value') === value,
      )[0];
      assert.ok(btn, `missing button ${setting}=${value}`);
      assert.ok(btn.getAttribute('data-active') !== null, `${setting}=${value} must expose data-active`);
    }
  }

  // All seven module toggles keep data-module-toggle.
  const moduleKeys = [
    'rippleMatrix',
    'prismRim',
    'horizonAurora',
    'crystalSlider',
    'whaleCompanions',
    'homeStage',
    'themeStyles',
  ];
  for (const key of moduleKeys) {
    const toggle = findAll(container, (n) => n.getAttribute?.('data-module-toggle') === key)[0];
    assert.ok(toggle, `missing module toggle ${key}`);
  }

  // Cleaned copy: Prism Theme naming, minimal single-line credit, no noisy badges/status bar.
  assert.ok(container.textContent.includes('棱镜主题套件'));
  assert.ok(container.textContent.includes('追光棱镜边框'));
  assert.ok(container.textContent.includes('像素桌宠'));
  assert.ok(container.textContent.includes('7 / 7 已启用'));
  assert.ok(container.textContent.includes('v1.3.3'));
  assert.ok(container.textContent.includes('@Knight-wb'));
  for (const unwanted of [
    'RMvdesi',
    'xzjhhh',
    '定制版',
    '定制维护',
    '原创',
    'WebGL2 光学引擎',
    '240px 追光棱镜边框',
    '上下文液柱',
    '↑↑↓↓←→←→BA',
    '边框 + 试管',
  ]) {
    assert.equal(container.textContent.includes(unwanted), false, `settings UI must not include: ${unwanted}`);
  }
  assert.equal(findAll(container, (n) => n.getAttribute?.('data-prism-status-bar') === 'true').length, 0);

  // Speech bubble toggle defaults to off.
  const bubbleToggle = findAll(container, (n) => n.getAttribute?.('data-setting') === 'petSpeechBubble')[0];
  assert.ok(bubbleToggle, 'missing petSpeechBubble toggle');
  assert.equal(bubbleToggle.getAttribute('aria-checked'), 'false');

  // Floating toggle switch defaults to on.
  const floatingToggle = findAll(container, (n) => n.getAttribute?.('data-setting') === 'floatingToggle')[0];
  assert.ok(floatingToggle, 'missing floatingToggle switch');
  assert.equal(floatingToggle.getAttribute('aria-checked'), 'true');

  // Primary 3-tab switcher exists.
  assert.equal(findAll(container, (n) => n.getAttribute?.('data-prism-tab')).length, 3);

  // Reset hook survives.
  const reset = findAll(container, (n) => n.getAttribute?.('data-prism-reset') === 'true')[0];
  assert.ok(reset, 'reset button must keep data-prism-reset');

  // Label spans are present so the ellipsis rule has a target in the DOM.
  assert.ok(findAll(container, (n) => n.className === 'dsh-prism-seg-label').length >= 6);
  assert.ok(findAll(container, (n) => n.className === 'dsh-prism-palette-label').length >= 4);

  panel.dispose();
  assert.equal(container.children.length, 0);
});
