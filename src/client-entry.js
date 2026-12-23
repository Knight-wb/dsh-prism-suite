import { createConfigStore, PALETTES, ACCENTS, PRESETS } from './core/config.js';
import { clearNonChatViewAttribute } from './core/view-guard.js';
import { mountThemeStyles } from './theme/palettes.js';
import { mountHomeStage } from './engines/home-stage.js';
import { mountRippleMatrix } from './engines/ripple-matrix.js';
import { mountPrismRim } from './engines/prism-rim.js';
import { mountHorizonAurora } from './engines/horizon-aurora.js';
import { mountCrystalSlider } from './engines/crystal-slider.js';
import { mountWhaleCompanions } from './engines/whale-companions.js';
import {
  createReactSettingsSection,
  mountDomSettingsPanel,
  SETTINGS_STYLE_ID,
} from './ui/settings-panel.js';
import { mountPrismDock } from './ui/prism-dock.js';

const PLUGIN_ID = 'dsh-prism-suite';
const registeredLoaders = new WeakSet();

export function createPrismRuntime(opts = {}) {
  const doc =
    'doc' in opts ? opts.doc : typeof document !== 'undefined' ? document : null;
  const win =
    'win' in opts ? opts.win : typeof window !== 'undefined' ? window : null;

  const configStore =
    opts.configStore ??
    createConfigStore({
      ...opts,
      doc,
      win,
    });

  const isDshHost = Boolean(win?.__ModuleLoader__);
  const allowSimulation =
    typeof opts.allowSimulation === 'boolean' ? opts.allowSimulation : !isDshHost;

  const engineOpts = { ...opts, doc, win, allowSimulation };

  // Mount homeStage FIRST so layout attributes (`data-dsh-prism-home-stage`,
  // `data-dsh-prism-hero`, `data-dsh-prism-composer-dock`) are applied before
  // downstream engines measure composer and hero bounding rects.
  const homeStage = mountHomeStage(configStore, engineOpts);

  const engines = {
    homeStage,
    themeStyles: mountThemeStyles(configStore, engineOpts),
    rippleMatrix: mountRippleMatrix(configStore, engineOpts),
    prismRim: mountPrismRim(configStore, engineOpts),
    horizonAurora: mountHorizonAurora(configStore, engineOpts),
    crystalSlider: mountCrystalSlider(configStore, engineOpts),
    whaleCompanions: mountWhaleCompanions(configStore, engineOpts),
  };

  let disposed = false;
  let lastResolvedDark = configStore.resolveDark();

  function handleCompanionAction(action) {
    if (disposed) return;
    if (action === 'poke') engines.whaleCompanions?.poke?.('whale-chan');
    else if (action === 'flight') engines.whaleCompanions?.triggerFlight?.();
    else if (action === 'rainbow') engines.whaleCompanions?.triggerRainbow?.();
    else if (action === 'stack') engines.whaleCompanions?.triggerStackTower?.();
    else if (action === 'unstack') engines.whaleCompanions?.triggerUnstack?.();
    else if (action === 'sleep') engines.whaleCompanions?.triggerSleepToggle?.();
    else if (action === 'carnival') engines.whaleCompanions?.triggerCarnival?.();
    else if (action === 'conga') engines.whaleCompanions?.triggerConga?.();
    else if (action === 'highFive') engines.whaleCompanions?.triggerHighFive?.();
    else if (action === 'bubbleRing') engines.whaleCompanions?.triggerBubbleRing?.();
    else if (action === 'somersault') engines.whaleCompanions?.triggerSomersault?.();
    else if (action === 'parachute') engines.whaleCompanions?.triggerParachute?.();
    else if (typeof action === 'string' && action.startsWith('prop:')) {
      engines.whaleCompanions?.setDemoProp?.(action.slice(5));
    } else if (typeof action === 'string' && action.startsWith('ev:')) {
      engines.whaleCompanions?.notifySessionEvent?.(action.slice(3));
    } else if (typeof action === 'string' && action.startsWith('emo:')) {
      engines.whaleCompanions?.triggerEmotion?.(action.slice(4));
    } else if (typeof action === 'string' && action.startsWith('skit:')) {
      engines.whaleCompanions?.triggerSkit?.(action.slice(5));
    }
  }

  // Local DSH edition: right-hand Prism Dock hosting the same settings panel
  // (Antigravity-style right workbench placement; toggled by Alt+Shift+P).
  const prismDock = mountPrismDock({
    doc,
    win,
    configStore,
    onOpenChange: opts.onDockOpenChange,
    mountSettings: (container) =>
      mountDomSettingsPanel(container, configStore, getEngineStats, handleCompanionAction),
  });
  engines.prismDock = prismDock;

  function updateAll() {
    if (disposed) return;
    lastResolvedDark = configStore.resolveDark();
    engines.homeStage?.update?.();
    engines.themeStyles?.update?.();
    engines.rippleMatrix?.update?.();
    engines.prismRim?.update?.();
    engines.horizonAurora?.update?.();
    engines.crystalSlider?.update?.();
    engines.whaleCompanions?.refreshTarget?.();
    engines.whaleCompanions?.update?.();
  }

  const unsubscribe =
    typeof configStore.subscribe === 'function'
      ? configStore.subscribe(() => {
          updateAll();
        })
      : () => {};

  // Watch host theme changes when themeMode === 'auto'
  let hostThemeObserver = null;
  if (
    doc &&
    doc.documentElement &&
    typeof win?.MutationObserver === 'function'
  ) {
    try {
      hostThemeObserver = new win.MutationObserver(() => {
        if (disposed || engines.themeStyles?.isSyncingHostDark?.()) return;
        const cfg = configStore.get();
        if (cfg.themeMode !== 'auto') {
          const wantDark = cfg.themeMode === 'dark';
          const hasDark = Boolean(doc.body?.hasAttribute?.('data-ds-dark-theme'));
          if (hasDark !== wantDark) {
            engines.themeStyles?.recordExternalHostDark?.(hasDark);
            engines.themeStyles?.update?.();
          }
          return;
        }
        const nextDark = configStore.resolveDark();
        if (nextDark !== lastResolvedDark) {
          updateAll();
        }
      });
      hostThemeObserver.observe(doc.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'data-color-scheme', 'style', 'data-ds-theme-source'],
      });
      if (doc.body) {
        hostThemeObserver.observe(doc.body, {
          attributes: true,
          attributeFilter: ['class', 'data-ds-dark-theme', 'data-ds-light-theme'],
        });
      }
    } catch {
      hostThemeObserver = null;
    }
  }

  let mediaQuery = null;
  const onMediaChange = () => {
    if (disposed) return;
    if (configStore.get().themeMode !== 'auto') return;
    const nextDark = configStore.resolveDark();
    if (nextDark !== lastResolvedDark) {
      updateAll();
    }
  };
  if (win && typeof win.matchMedia === 'function') {
    try {
      mediaQuery = win.matchMedia('(prefers-color-scheme: dark)');
      if (typeof mediaQuery?.addEventListener === 'function') {
        mediaQuery.addEventListener('change', onMediaChange);
      } else if (typeof mediaQuery?.addListener === 'function') {
        mediaQuery.addListener(onMediaChange);
      }
    } catch {
      mediaQuery = null;
    }
  }

  function getEngineStats() {
    const cfg = configStore.get();
    const homeStage = engines.homeStage?.getStats?.() ?? {
      active: false,
      stageActive: false,
      haloActive: false,
      hasHero: false,
      hasComposer: false,
      sleeping: true,
      backend: 'none',
    };
    const rippleMatrix = engines.rippleMatrix?.getStats?.() ?? {
      active: false,
      sleeping: true,
      backend: 'none',
      fps: 0,
    };
    const prismRim = engines.prismRim?.getStats?.() ?? {
      active: false,
      sleeping: true,
      targetCount: 0,
      paintedCount: 0,
      backend: 'none',
    };
    const horizonAurora = engines.horizonAurora?.getStats?.() ?? {
      active: false,
      sleeping: true,
      backend: 'none',
      fps: 0,
      surge: 0,
      reach: 0,
    };
    const crystalSlider = engines.crystalSlider?.getStats?.() ?? {
      active: false,
      sleeping: true,
      backend: 'none',
      mounted: false,
    };
    const whaleCompanions = engines.whaleCompanions?.getStats?.() ?? {
      active: false,
      sleeping: true,
      enabled: false,
      companionCount: 0,
      maxStackHeight: 0,
      rainbowTimer: 0,
      particleCount: 0,
      hasTarget: false,
      railWidth: 0,
      backend: 'none',
    };
    const themeStyles = {
      active: !disposed && Boolean(cfg.modules?.themeStyles),
    };

    const visualEngines = [
      rippleMatrix,
      horizonAurora,
      crystalSlider,
      prismRim,
      whaleCompanions,
    ];
    let backend = 'none';
    if (visualEngines.some((e) => e.backend === 'webgl2')) {
      backend = 'webgl2';
    } else if (visualEngines.some((e) => e.backend === '2d')) {
      backend = '2d';
    }

    const fps = visualEngines.reduce((maxFps, e) => {
      const value = e.sleeping ? 0 : Number(e.fps) || 0;
      return Math.max(maxFps, value);
    }, 0);

    const activeCount = visualEngines.filter((e) => e.active && !e.sleeping).length;
    const sleeping = activeCount === 0 && fps === 0;

    return {
      homeStage,
      rippleMatrix,
      prismRim,
      horizonAurora,
      crystalSlider,
      whaleCompanions,
      themeStyles,
      summary: {
        backend,
        fps: Math.round(fps),
        sleeping,
        activeCount,
      },
    };
  }

  function triggerBurst(x, y) {
    if (disposed) return;
    engines.rippleMatrix?.triggerBurst?.(x, y);
  }

  function setStreaming(active) {
    if (disposed) return;
    engines.horizonAurora?.setActive?.(Boolean(active));
  }

  function pokeCompanion(id) {
    if (disposed) return;
    engines.whaleCompanions?.poke?.(id);
  }

  function triggerRainbow() {
    if (disposed) return;
    engines.whaleCompanions?.triggerRainbow?.();
  }

  function triggerFlight() {
    if (disposed) return;
    engines.whaleCompanions?.triggerFlight?.();
  }

  function triggerStackTower() {
    if (disposed) return;
    engines.whaleCompanions?.triggerStackTower?.();
  }

  function triggerCarnival() {
    if (disposed) return;
    engines.whaleCompanions?.triggerCarnival?.();
  }

  function toggleCompanionsSleep() {
    if (disposed) return false;
    return engines.whaleCompanions?.triggerSleepToggle?.() ?? false;
  }

  function notifySessionEvent(eventType) {
    if (disposed) return false;
    return engines.whaleCompanions?.notifySessionEvent?.(eventType) ?? false;
  }

  function setSeasonalTheme(theme) {
    if (disposed) return;
    configStore.set({ seasonalTheme: theme });
  }

  function setDecorStyle(style) {
    if (disposed) return;
    configStore.set({ decorStyle: style });
  }

  function triggerParachute(id) {
    if (disposed) return false;
    return engines.whaleCompanions?.triggerParachute?.(id) ?? false;
  }

  function setDemoProp(propName, duration, targetId) {
    if (disposed) return false;
    return engines.whaleCompanions?.setDemoProp?.(propName, duration, targetId) ?? false;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    unsubscribe();

    if (hostThemeObserver) {
      hostThemeObserver.disconnect();
      hostThemeObserver = null;
    }

    if (mediaQuery) {
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', onMediaChange);
      } else if (typeof mediaQuery.removeListener === 'function') {
        mediaQuery.removeListener(onMediaChange);
      }
      mediaQuery = null;
    }

    engines.whaleCompanions?.dispose?.();
    engines.crystalSlider?.dispose?.();
    engines.horizonAurora?.dispose?.();
    engines.prismRim?.dispose?.();
    engines.rippleMatrix?.dispose?.();
    engines.prismDock?.dispose?.();
    engines.themeStyles?.dispose?.();
    engines.homeStage?.dispose?.();
    clearNonChatViewAttribute(doc);

    if (doc && typeof doc.querySelectorAll === 'function') {
      const leftovers = doc.querySelectorAll(
        '[data-dsh-prism-layer], [data-dsh-whale-companions], [data-dsh-prism-composer-halo]',
      );
      for (const node of leftovers) {
        node.remove?.();
      }
    }
    const settingsStyle = doc?.getElementById?.(SETTINGS_STYLE_ID);
    if (settingsStyle && !doc?.querySelector?.('[data-prism-settings]')) {
      settingsStyle.remove?.();
    }
  }

  return {
    configStore,
    engines,
    getEngineStats,
    triggerBurst,
    setStreaming,
    pokeCompanion,
    triggerRainbow,
    triggerFlight,
    triggerStackTower,
    triggerCarnival,
    toggleCompanionsSleep,
    notifySessionEvent,
    setSeasonalTheme,
    setDecorStyle,
    triggerParachute,
    setDemoProp,
    handleCompanionAction,
    update: updateAll,
    dispose,
  };
}

function registerSlotCompat(ctx, slotName, descriptor, component) {
  if (!ctx?.slots) return;
  const payload = { name: slotName, ...descriptor };
  if (
    typeof ctx.slots.inject === 'function' &&
    typeof ctx.slots.register === 'function'
  ) {
    ctx.slots.inject(slotName, () => ctx.slots.register(payload, component));
  } else if (typeof ctx.slots.register === 'function') {
    ctx.slots.register(payload, component);
  }
}

export function registerDshPlugin(win = typeof window !== 'undefined' ? window : null) {
  if (
    !win ||
    !win.__ModuleLoader__ ||
    typeof win.__ModuleLoader__.load !== 'function'
  ) {
    return false;
  }

  if (registeredLoaders.has(win.__ModuleLoader__)) {
    return true;
  }
  registeredLoaders.add(win.__ModuleLoader__);

  win.__ModuleLoader__.load({
    id: PLUGIN_ID,
    factory: (require) => {
      const react = typeof require === 'function' ? require('react') : null;

      return {
        name: PLUGIN_ID,
        inject: ['slots'],
        apply(ctx) {
          const doc =
            win.document ?? (typeof document !== 'undefined' ? document : null);
          const configStore = createConfigStore({ win, doc });
          let activeRuntime = null;
          let dockOpen = false;
          const dockListeners = new Set();
          const notifyDockListeners = (next) => {
            dockOpen = Boolean(next);
            for (const fn of [...dockListeners]) {
              try {
                fn(dockOpen);
              } catch {
                // Isolate listener failures
              }
            }
          };

          const getStats = () =>
            activeRuntime ? activeRuntime.getEngineStats() : null;

          const startRuntime = () => {
            if (activeRuntime) {
              activeRuntime.dispose();
              activeRuntime = null;
            }
            activeRuntime = createPrismRuntime({
              configStore,
              win,
              doc,
              allowSimulation: false,
              onDockOpenChange: notifyDockListeners,
            });
            notifyDockListeners(activeRuntime.engines?.prismDock?.isOpen?.() ?? false);
            return () => {
              if (activeRuntime) {
                activeRuntime.dispose();
                activeRuntime = null;
              }
              notifyDockListeners(false);
            };
          };

          if (ctx && typeof ctx.effect === 'function') {
            ctx.effect(startRuntime, 'dsh-obsidian-prism: runtime');
          } else {
            const stop = startRuntime();
            if (ctx && typeof ctx.on === 'function') {
              ctx.on('dispose', stop);
            }
          }

          if (react && ctx?.slots) {
            const SettingsSection = createReactSettingsSection(
              react,
              configStore,
              getStats,
              (action) => activeRuntime?.handleCompanionAction?.(action),
            );

            const labelFn = () => {
              try {
                if (ctx.locale && typeof ctx.locale.get === 'function') {
                  const lang = ctx.locale.get();
                  if (typeof lang === 'string' && lang.toLowerCase().startsWith('en')) {
                    return 'Prism Suite';
                  }
                }
              } catch {
                // Ignore optional locale lookup failures
              }
              return '棱镜主题套件';
            };

            registerSlotCompat(
              ctx,
              'settings.section',
              { id: 'obsidian-prism', order: 40, label: labelFn },
              SettingsSection,
            );

            registerSlotCompat(
              ctx,
              'plugins.bundle.config',
              { key: PLUGIN_ID },
              SettingsSection,
            );

            const h = react.createElement;
            const PrismHeaderToggleButton = () => {
              const [openState, setOpenState] = react.useState(() => dockOpen);
              const [isDark, setIsDark] = react.useState(() => configStore.resolveDark());
              react.useEffect(() => {
                const onDock = (next) => setOpenState(Boolean(next));
                dockListeners.add(onDock);
                setOpenState(activeRuntime?.engines?.prismDock?.isOpen?.() ?? dockOpen);
                const unsubCfg = configStore.subscribe(() => setIsDark(configStore.resolveDark()));
                setIsDark(configStore.resolveDark());
                activeRuntime?.engines?.prismDock?.reposition?.();
                return () => {
                  dockListeners.delete(onDock);
                  unsubCfg?.();
                  activeRuntime?.engines?.prismDock?.reposition?.();
                };
              }, []);
              return h(
                'button',
                {
                  type: 'button',
                  className: 'dsh-prism-header-slot-btn',
                  'data-dsh-prism-header-slot': 'true',
                  'data-dsh-header-toolbar-item': 'obsidian-prism',
                  'data-prism-dock-dark': String(Boolean(isDark)),
                  'data-open': String(Boolean(openState)),
                  'aria-expanded': String(Boolean(openState)),
                  'aria-label': '打开/关闭棱镜主题套件面板',
                  title: '棱镜主题套件 (Alt+Shift+P)',
                  onClick: () => {
                    const dockApi = activeRuntime?.engines?.prismDock;
                    if (!dockApi) return;
                    dockApi.setOpen(!dockApi.isOpen());
                  },
                },
                h('span', { className: 'dsh-prism-dock-toggle-gem', 'aria-hidden': 'true' }),
                'Prism',
              );
            };

            registerSlotCompat(
              ctx,
              'conversation.session.header.utilities',
              { id: 'obsidian-prism-dock-toggle', order: 80, label: () => 'Prism' },
              PrismHeaderToggleButton,
            );
          }
        },
      };
    },
  });

  return true;
}

const publicApi = {
  createPrismRuntime,
  registerDshPlugin,
  mountDomSettingsPanel,
  createReactSettingsSection,
  createConfigStore,
  PALETTES,
  ACCENTS,
  PRESETS,
};

if (typeof globalThis !== 'undefined') {
  globalThis.__DSH_OBSIDIAN_PRISM__ = publicApi;
  globalThis.__DSH_PRISM_SUITE__ = publicApi;
}
if (typeof window !== 'undefined') {
  window.__DSH_OBSIDIAN_PRISM__ = publicApi;
  window.__DSH_PRISM_SUITE__ = publicApi;
  registerDshPlugin(window);
}
