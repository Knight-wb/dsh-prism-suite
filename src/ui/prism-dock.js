/**
 * Local DSH edition: Antigravity-style right-hand Prism Dock.
 *
 * Hosts the Obsidian Prism settings panel in a refined frosted-glass right-edge
 * workbench toggled via the top-right header utility slot (`conversation.session.header.utilities`,
 * dynamically ordered alongside other plugins) or a smart header-aligned fallback
 * button on blank/hero views (`Alt+Shift+P`). Never floats inside chat messages.
 */

export const PRISM_DOCK_STYLE_ID = 'dsh-obsidian-prism-dock-style';
const DOCK_POS_KEY = 'dsh-obsidian-prism:dock-open:v1';
const DOCK_W_KEY = 'dsh-obsidian-prism:dock-width:v1';
const TOGGLE_POS_KEY = 'dsh-obsidian-prism:toggle-pos:v1';
const HEADER_SLOT_SELECTOR = '[data-dsh-prism-header-slot="true"]';
const HEADER_ITEM_ID = 'obsidian-prism';

const DOCK_CSS = `
.dsh-prism-dock-toggle,
.dsh-prism-header-slot-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 28px;
  padding: 0 9px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsh-prism-ink, var(--dsw-alias-label-secondary, #CBD5E1));
  font: 550 12px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  letter-spacing: 0.01em;
  cursor: pointer;
  white-space: nowrap;
  flex: none;
  -webkit-app-region: no-drag;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease, box-shadow 180ms ease, opacity 160ms ease;
}
.dsh-prism-dock-toggle:hover,
.dsh-prism-header-slot-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.08));
  border-color: var(--dsh-prism-border, rgba(232, 236, 244, 0.14));
  color: var(--dsh-prism-ink, var(--dsw-alias-label-primary, #F1F5F9));
}
.dsh-prism-dock-toggle[data-open="true"],
.dsh-prism-header-slot-btn[data-open="true"] {
  background: color-mix(in srgb, var(--dsh-prism-accent, #7C9CFF) 16%, transparent);
  border-color: color-mix(in srgb, var(--dsh-prism-accent, #7C9CFF) 48%, transparent);
  color: var(--dsh-prism-ink, #F8FAFC);
  box-shadow: 0 0 12px var(--dsh-prism-accent-glow, rgba(124, 156, 255, 0.28));
}
.dsh-prism-dock-toggle[data-prism-dock-dark="false"],
.dsh-prism-header-slot-btn[data-prism-dock-dark="false"] {
  color: var(--dsh-prism-ink, #334155);
}
.dsh-prism-dock-toggle[data-prism-dock-dark="false"]:hover,
.dsh-prism-header-slot-btn[data-prism-dock-dark="false"]:hover {
  background: rgba(15, 23, 42, 0.06);
  border-color: rgba(15, 23, 42, 0.10);
  color: #0F172A;
}
.dsh-prism-dock-toggle {
  position: fixed;
  right: 20px;
  bottom: 24px;
  z-index: 40;
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--dsh-prism-border, rgba(232, 236, 244, 0.18));
  background: color-mix(in srgb, var(--dsh-prism-canvas, #101218) 82%, rgba(255, 255, 255, 0.04));
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(16px) saturate(1.3);
  -webkit-backdrop-filter: blur(16px) saturate(1.3);
  cursor: grab;
  user-select: none;
  touch-action: none;
}
.dsh-prism-dock-toggle[data-dragging="true"] {
  cursor: grabbing;
  transition: none;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.44), 0 0 14px var(--dsh-prism-accent-glow, rgba(124, 156, 255, 0.32));
}
.dsh-prism-dock-toggle[data-prism-dock-dark="false"] {
  border-color: rgba(15, 23, 42, 0.12);
  background: color-mix(in srgb, var(--dsh-prism-surface, #FFFFFF) 86%, rgba(246, 249, 253, 0.92));
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.92);
}
.dsh-prism-dock-toggle-gem {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  transform: rotate(45deg);
  flex-shrink: 0;
  background: linear-gradient(135deg, var(--dsh-prism-accent, #7C9CFF), var(--dsh-prism-accent-secondary, #C084FC));
  box-shadow: 0 0 8px var(--dsh-prism-accent-glow, rgba(124, 156, 255, 0.34));
}
.dsh-prism-dock {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 45;
  width: min(420px, 92vw);
  min-width: 320px;
  display: flex;
  flex-direction: column;
  background: color-mix(in srgb, var(--dsh-prism-canvas, #101218) 84%, rgba(255, 255, 255, 0.03));
  color: var(--dsh-prism-ink, #E8ECF4);
  border-left: 1px solid color-mix(in srgb, var(--dsh-prism-border, rgba(232, 236, 244, 0.12)) 120%, transparent);
  box-shadow: -22px 0 56px rgba(0, 0, 0, 0.42), inset 1px 0 0 rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(26px) saturate(1.35);
  -webkit-backdrop-filter: blur(26px) saturate(1.35);
  transform: translateX(0);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
  overflow: hidden;
}
.dsh-prism-dock[data-prism-dock-dark="false"] {
  background: color-mix(in srgb, var(--dsh-prism-surface, #FFFFFF) 86%, rgba(246, 249, 253, 0.92));
  color: var(--dsh-prism-ink, #18212F);
  border-left: 1px solid rgba(15, 23, 42, 0.10);
  box-shadow: -18px 0 48px rgba(15, 23, 42, 0.12), inset 1px 0 0 rgba(255, 255, 255, 0.92);
}
.dsh-prism-dock::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1.5px;
  pointer-events: none;
  z-index: 2;
  background: linear-gradient(90deg, transparent 0%, var(--dsh-prism-accent, #7C9CFF) 38%, var(--dsh-prism-accent-secondary, #C084FC) 68%, transparent 100%);
  opacity: 0.78;
}
.dsh-prism-dock[data-open="false"] {
  transform: translateX(calc(100% + 12px));
  pointer-events: none;
}
.dsh-prism-dock-grip {
  position: absolute;
  left: -4px;
  top: 50%;
  width: 8px;
  height: 56px;
  margin-top: -28px;
  border-radius: 999px;
  cursor: ew-resize;
  z-index: 3;
  background: color-mix(in srgb, var(--dsh-prism-accent, #7C9CFF) 48%, transparent);
  opacity: 0;
  transition: opacity 160ms ease;
}
.dsh-prism-dock:hover .dsh-prism-dock-grip { opacity: 1; }
.dsh-prism-dock-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 16px 12px;
  border-bottom: 1px solid var(--dsh-prism-border, rgba(232, 236, 244, 0.10));
  color: inherit;
  font: 600 13px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  flex-shrink: 0;
}
.dsh-prism-dock-head-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: 0.01em;
}
.dsh-prism-dock-close {
  appearance: none;
  border: 1px solid transparent;
  background: rgba(148, 163, 184, 0.08);
  color: var(--dsh-prism-ink-muted, #94A0B8);
  width: 26px;
  height: 26px;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  line-height: 1;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}
.dsh-prism-dock-close:hover {
  background: rgba(148, 163, 184, 0.18);
  border-color: var(--dsh-prism-border, rgba(232, 236, 244, 0.18));
  color: inherit;
}
.dsh-prism-dock-body {
  flex: 1 1 auto;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 14px 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  container-type: inline-size;
  container-name: prism-dock;
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.24) transparent;
}
.dsh-prism-dock-body::-webkit-scrollbar {
  width: 4px;
}
.dsh-prism-dock-body::-webkit-scrollbar-track {
  background: transparent;
}
.dsh-prism-dock-body::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.24);
  border-radius: 999px;
}
.dsh-prism-dock-body::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.42);
}
.dsh-prism-dock-body .dsh-prism-settings {
  max-width: none;
  width: 100%;
  border: 0;
  box-shadow: none;
  background: transparent;
  padding: 0;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
.dsh-prism-dock-foot {
  padding: 9px 14px 10px;
  border-top: 1px solid var(--dsh-prism-border, rgba(232, 236, 244, 0.10));
  color: var(--dsh-prism-ink-muted, #94A0B8);
  font: 500 11px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  white-space: nowrap;
  flex-shrink: 0;
  overflow: hidden;
}
.dsh-prism-dock-foot > span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (prefers-reduced-motion: reduce) {
  .dsh-prism-dock, .dsh-prism-dock-toggle, .dsh-prism-header-slot-btn { transition: none; }
}
`;

function readStored(win, key, fallback) {
  try {
    const raw = win?.localStorage?.getItem?.(key);
    return raw === null || raw === undefined || raw === '' ? fallback : raw;
  } catch {
    return fallback;
  }
}

function writeStored(win, key, value) {
  try {
    win?.localStorage?.setItem?.(key, String(value));
  } catch {
    // Ignore storage failures (private mode / sandboxed frames)
  }
}

function isRectVisible(el) {
  if (!el || typeof el.getBoundingClientRect !== 'function') return null;
  try {
    const r = el.getBoundingClientRect();
    if (!r || !Number.isFinite(r.width) || !Number.isFinite(r.height)) return null;
    if (r.width <= 0 || r.height <= 0) return null;
    return r;
  } catch {
    return null;
  }
}

export function mountPrismDock({ doc, win, configStore, mountSettings, onOpenChange }) {
  if (!doc || !win || typeof doc.createElement !== 'function') {
    return { dispose() {}, setOpen() {}, isOpen: () => false, reposition() {} };
  }
  if (typeof mountSettings !== 'function') {
    return { dispose() {}, setOpen() {}, isOpen: () => false, reposition() {} };
  }

  let disposed = false;
  let open = readStored(win, DOCK_POS_KEY, '0') === '1';
  let layoutRaf = 0;

  const styleEl = doc.createElement('style');
  styleEl.id = PRISM_DOCK_STYLE_ID;
  styleEl.textContent = DOCK_CSS;
  (doc.head || doc.documentElement)?.appendChild?.(styleEl);

  const toggle = doc.createElement('button');
  toggle.type = 'button';
  toggle.className = 'dsh-prism-dock-toggle';
  toggle.setAttribute('data-dsh-prism-dock-toggle', 'true');
  toggle.setAttribute('data-dsh-header-toolbar-item', HEADER_ITEM_ID);
  toggle.setAttribute('aria-label', '打开/关闭棱镜主题套件面板');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.title = '棱镜主题套件 (Alt+Shift+P)';
  const gem = doc.createElement('span');
  gem.className = 'dsh-prism-dock-toggle-gem';
  gem.setAttribute('aria-hidden', 'true');
  toggle.appendChild(gem);
  toggle.appendChild(doc.createTextNode('Prism'));

  const dock = doc.createElement('div');
  dock.className = 'dsh-prism-dock';
  dock.setAttribute('data-dsh-prism-dock', 'true');
  dock.setAttribute('data-open', 'false');
  dock.setAttribute('aria-label', '棱镜主题套件');

  const grip = doc.createElement('div');
  grip.className = 'dsh-prism-dock-grip';
  grip.title = '拖动调整宽度';
  dock.appendChild(grip);

  const head = doc.createElement('header');
  head.className = 'dsh-prism-dock-head';
  const headTitle = doc.createElement('span');
  headTitle.className = 'dsh-prism-dock-head-title';
  const headGem = doc.createElement('span');
  headGem.className = 'dsh-prism-dock-toggle-gem';
  headGem.setAttribute('aria-hidden', 'true');
  headTitle.appendChild(headGem);
  headTitle.appendChild(doc.createTextNode('棱镜主题套件'));
  const closeBtn = doc.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'dsh-prism-dock-close';
  closeBtn.setAttribute('aria-label', '关闭棱镜主题套件面板');
  closeBtn.textContent = '×';
  head.appendChild(headTitle);
  head.appendChild(closeBtn);

  const body = doc.createElement('div');
  body.className = 'dsh-prism-dock-body';
  const settingsPanel = mountSettings(body);

  const foot = doc.createElement('footer');
  foot.className = 'dsh-prism-dock-foot';
  const footL = doc.createElement('span');
  footL.textContent = 'Alt+Shift+P · 拖左缘调宽';
  foot.appendChild(footL);

  dock.appendChild(head);
  dock.appendChild(body);
  dock.appendChild(foot);
  (doc.body || doc.documentElement)?.appendChild?.(toggle);
  (doc.body || doc.documentElement)?.appendChild?.(dock);

  const savedWidth = Number(readStored(win, DOCK_W_KEY, '420'));
  if (Number.isFinite(savedWidth) && savedWidth >= 320 && savedWidth <= 620) {
    dock.style.width = `${savedWidth}px`;
  }

  function syncTheme() {
    const isDark = configStore?.resolveDark?.() ?? true;
    dock.setAttribute('data-prism-dock-dark', String(Boolean(isDark)));
    toggle.setAttribute('data-prism-dock-dark', String(Boolean(isDark)));
  }

  function readTogglePos() {
    try {
      const raw = readStored(win, TOGGLE_POS_KEY, '');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
        return { x: parsed.x, y: parsed.y };
      }
    } catch {
      // ignore
    }
    return null;
  }

  let savedTogglePos = readTogglePos();

  function clampTogglePos(pos) {
    const vw = Math.max(200, win.innerWidth || 1280);
    const vh = Math.max(200, win.innerHeight || 800);
    const rect = isRectVisible(toggle);
    const w = rect ? rect.width : 76;
    const h = rect ? rect.height : 32;
    return {
      x: Math.round(Math.max(8, Math.min(vw - w - 8, pos.x))),
      y: Math.round(Math.max(8, Math.min(vh - h - 8, pos.y))),
    };
  }

  function applyTogglePos() {
    if (!savedTogglePos) {
      toggle.style.left = '';
      toggle.style.top = '';
      toggle.style.right = '20px';
      toggle.style.bottom = '24px';
      return;
    }
    const clamped = clampTogglePos(savedTogglePos);
    toggle.style.right = 'auto';
    toggle.style.bottom = 'auto';
    toggle.style.left = `${clamped.x}px`;
    toggle.style.top = `${clamped.y}px`;
  }

  function positionToggle() {
    if (disposed || typeof doc.querySelectorAll !== 'function') return;

    const floatingEnabled = configStore?.get?.()?.floatingToggle !== false;
    if (!floatingEnabled) {
      toggle.style.display = 'none';
      toggle.setAttribute('data-floating-enabled', 'false');
      return;
    }
    toggle.setAttribute('data-floating-enabled', 'true');

    // If the native React header utility slot button is mounted & visible, hide floating pill.
    const slotBtns = doc.querySelectorAll(HEADER_SLOT_SELECTOR);
    for (const btn of slotBtns) {
      if (isRectVisible(btn)) {
        toggle.style.display = 'none';
        toggle.setAttribute('data-slot-active', 'true');
        return;
      }
    }

    toggle.style.display = '';
    toggle.setAttribute('data-slot-active', 'false');
    applyTogglePos();
  }

  function schedulePosition() {
    if (disposed) return;
    if (layoutRaf) return;
    if (typeof win.requestAnimationFrame === 'function') {
      layoutRaf = win.requestAnimationFrame(() => {
        layoutRaf = 0;
        positionToggle();
      });
    } else {
      positionToggle();
    }
  }

  function applyOpen(next, persist = true) {
    open = Boolean(next);
    dock.setAttribute('data-open', String(open));
    toggle.setAttribute('data-open', String(open));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.style.opacity = open ? '0' : '1';
    toggle.style.pointerEvents = open ? 'none' : '';
    if (persist) writeStored(win, DOCK_POS_KEY, open ? '1' : '0');
    if (typeof onOpenChange === 'function') {
      try {
        onOpenChange(open);
      } catch {
        // Isolate observer failures
      }
    }
  }

  syncTheme();
  applyOpen(open, false);
  positionToggle();

  let toggleDrag = null;
  let suppressToggleClick = false;
  const onTogglePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const rect = toggle.getBoundingClientRect?.() ?? { left: (win.innerWidth || 1280) - 96, top: (win.innerHeight || 800) - 56 };
    toggleDrag = {
      startX: e.clientX ?? 0,
      startY: e.clientY ?? 0,
      origX: rect.left,
      origY: rect.top,
      moved: false,
    };
    try {
      toggle.setPointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };
  const onTogglePointerMove = (e) => {
    if (!toggleDrag) return;
    const dx = (e.clientX ?? 0) - toggleDrag.startX;
    const dy = (e.clientY ?? 0) - toggleDrag.startY;
    if (!toggleDrag.moved && Math.hypot(dx, dy) < 4) return;
    toggleDrag.moved = true;
    toggle.setAttribute('data-dragging', 'true');
    savedTogglePos = clampTogglePos({ x: toggleDrag.origX + dx, y: toggleDrag.origY + dy });
    applyTogglePos();
  };
  const onTogglePointerUp = () => {
    if (!toggleDrag) return;
    const wasMoved = toggleDrag.moved;
    toggleDrag = null;
    toggle.setAttribute('data-dragging', 'false');
    if (wasMoved && savedTogglePos) {
      suppressToggleClick = true;
      writeStored(win, TOGGLE_POS_KEY, JSON.stringify(savedTogglePos));
    }
  };

  const onToggle = () => {
    if (suppressToggleClick) {
      suppressToggleClick = false;
      return;
    }
    applyOpen(!open);
  };
  const onClose = () => applyOpen(false);
  const onKey = (e) => {
    if (!e || !e.altKey || !e.shiftKey) return;
    const key = String(e.key || '').toLowerCase();
    if (key !== 'p') return;
    e.preventDefault();
    applyOpen(!open);
  };
  toggle.addEventListener('pointerdown', onTogglePointerDown);
  win.addEventListener('pointermove', onTogglePointerMove);
  win.addEventListener('pointerup', onTogglePointerUp);
  toggle.addEventListener('click', onToggle);
  closeBtn.addEventListener('click', onClose);
  win.addEventListener('keydown', onKey);
  win.addEventListener('resize', schedulePosition, { passive: true });

  // Observe DOM changes that mount/unmount the native header utility slot or sibling plugins.
  let mo = null;
  if (typeof win.MutationObserver === 'function' && doc.body) {
    try {
      mo = new win.MutationObserver((records) => {
        if (disposed) return;
        for (const rec of records) {
          if (rec?.target === toggle || dock.contains?.(rec?.target)) continue;
          schedulePosition();
          return;
        }
      });
      mo.observe(doc.body, { childList: true, subtree: true });
    } catch {
      mo = null;
    }
  }

  const unsubConfig =
    typeof configStore?.subscribe === 'function'
      ? configStore.subscribe(() => {
          if (!disposed) {
            syncTheme();
            positionToggle();
          }
        })
      : () => {};

  // Drag-to-resize from the left grip (320–620px).
  let dragState = null;
  const onPointerDown = (e) => {
    dragState = { startX: e.clientX ?? 0, startW: dock.getBoundingClientRect().width || 420 };
    try {
      grip.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore pointer capture failures
    }
    e.preventDefault?.();
  };
  const onPointerMove = (e) => {
    if (!dragState) return;
    const dx = dragState.startX - (e.clientX ?? 0);
    const next = Math.max(320, Math.min(620, dragState.startW + dx));
    dock.style.width = `${Math.round(next)}px`;
  };
  const onPointerUp = () => {
    if (!dragState) return;
    dragState = null;
    const w = Math.round(dock.getBoundingClientRect().width || 420);
    writeStored(win, DOCK_W_KEY, w);
  };
  grip.addEventListener('pointerdown', onPointerDown);
  win.addEventListener('pointermove', onPointerMove);
  win.addEventListener('pointerup', onPointerUp);

  function dispose() {
    if (disposed) return;
    disposed = true;
    unsubConfig();
    if (layoutRaf && typeof win.cancelAnimationFrame === 'function') {
      win.cancelAnimationFrame(layoutRaf);
      layoutRaf = 0;
    }
    mo?.disconnect?.();
    mo = null;
    toggle.removeEventListener('pointerdown', onTogglePointerDown);
    win.removeEventListener('pointermove', onTogglePointerMove);
    win.removeEventListener('pointerup', onTogglePointerUp);
    toggle.removeEventListener('click', onToggle);
    closeBtn.removeEventListener('click', onClose);
    win.removeEventListener('keydown', onKey);
    win.removeEventListener('resize', schedulePosition);
    grip.removeEventListener('pointerdown', onPointerDown);
    win.removeEventListener('pointermove', onPointerMove);
    win.removeEventListener('pointerup', onPointerUp);
    dock.remove?.();
    toggle.remove?.();
    styleEl.remove?.();
    settingsPanel?.dispose?.();
  }

  return {
    dispose,
    setOpen: (next) => applyOpen(next),
    isOpen: () => open,
    reposition: positionToggle,
  };
}
