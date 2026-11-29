# Changelog

All notable changes to this project are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Every release states which vue-dockable-desktop and react-dockable-desktop releases it
corresponds to, as a **Parity** line. The three libraries version independently; the
feature-by-feature map is [docs/PARITY.md](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/PARITY.md).

## [Unreleased]

## [1.13.0] — 2026-11-29

**Parity: react-dockable-desktop 7.13.0** (vue-dockable-desktop 1.15.0 made the same port). A
context menu opened from a position, with no event, opens in the window its panel is in. A map, a
chart or a 3D view reports only a position to its own context-menu hook, so that is the call their
panels make; in a pop-out window the menu showed in the main window. One optional addition to the
API; nothing to change in an application.

### Fixed

- **A menu opened with only `x`/`y` from a panel in a pop-out window opens in that window.** The
  function `injectContextMenu()` gives a panel, or a managed widget's content, now opens such a
  menu in the window the panel is in. The window is read when the menu is shown, so a function kept
  for the panel's whole life (a map's `onShowContextMenu`) follows the panel into its own window
  and back. It showed in the main window, at the pop-out's coordinates. A menu opened with an
  `event` was already right. Reported by MapEvolution.

### Changed

- **A menu opened with only `x`/`y` by code that is not in a panel opens in the window the user
  is in:** `workspace.showContextMenu()`, and `injectContextMenu()` outside a panel. That is the
  rule toasts follow since 1.12.0: a pop-out window that has focus, else the main window. It was
  always the main window. Without pop-out windows nothing changes.

### Added

- **`ShowContextMenuOptions.document`** (optional): the document to open the menu in, a pop-out
  window's or the page's. It wins over the event's target, and is ignored once its window has
  closed. Seldom needed: the rules above choose the window.

### Docs

- **Chapter 8, Context menus:** which window a menu opens in, as one ordered rule. **Chapter 15:**
  a menu from a position, and testing one with Playwright. **PARITY:** rdd 7.13.0 traced.

### Tests

- Unit (`pop-out-menu-document.spec.ts`, XMD1–XMD3 and XMD5): a menu from a position opens in the
  panel's window, through a function kept since the panel was created, out and back; a managed
  widget's content, in its own window; the window the user is in for the workspace's call and
  outside a panel; `document` wins and is ignored once closed; unchanged without pop-outs.
- Browser (M19, `menuFromPosition`): the same, in a real pop-out window, with the menu at the click.

## [1.12.0] — 2026-11-22

**Parity: react-dockable-desktop 7.12.2** (vue-dockable-desktop 1.14.0 made the same port). Pop-out
windows: a panel can move into its own browser window, for a second monitor, and come back, without
its component being re-created: its state, scroll offsets and a canvas's WebGL context go with it,
and the page's styles follow it there. A managed widget out of its panel can go into a window too,
and a click inside a pop-out can open another one. rdd 7.12.0 is the feature, 7.12.1 the
click-from-a-pop-out fix and 7.12.2 the title icon's size; this release ports the final 7.12.2
behaviour at once. Same names as rdd
and vdd, with `ndd` where they say `rdd` / `vdd`, and Angular's idioms (signals, a component type
for the wrapper, its context by injection). Guide: [Pop-out windows](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/manual/15-popout-windows.md).
Off by default: an app that doesn't pass `popOut: true` sees no change.

### Added

- **`provideDockableDesktop({ popOut: true })` and `defaultOptions.canPopOut`: a panel can open in
  its own browser window.** The workspace allows it once, at creation (`WorkspaceConfig.popOut`, not
  kept on `workspace.config`), and each panel type opts in. Those panels get **"Open in new
  window"** in their tab and title-bar menus (after Float) and at the top of the floating window's ⋮
  menu. The window opens over the panel at its size (at least 320 × 240; 640 × 480 for a panel with
  no box on screen), unclamped, so a monitor left of or above the main one works. In development,
  `canPopOut` on a workspace without `popOut` warns.
- **`workspace.popOutPanel(id)` → `PopOutResult`, `returnPanel(id)` and `focusPanelWindow(id)` →
  `{ ok }`.** `popOutPanel` is synchronous and must run inside the user's click or key press; a
  click in any of the app's windows counts, a pop-out's included, and the window clicked is the one
  that opens the new window (rdd 7.12.1). It never throws and never shows anything on a refusal:
  `'disabled'`, `'no-window'` (no `<ndd-desktop>` rendered), `'not-open'`, `'not-allowed'`,
  `'no-gesture'`, `'blocked'`, `'no-window'` (the window closed first), `'not-allowed'` (a widget that
  couldn't leave its panel after all), `'not-open'` (its panel closed meanwhile), in that order. A panel already out comes forward. The
  built-in menu item shows a toast on `'blocked'`. `focusPanel(id)` on a popped-out panel brings
  its window forward too. New type: `PopOutResult`.
- **Where it comes back to:** a floating panel at its rect; a docked one into its tab-mates' group,
  else its own kept-empty group, else beside the panels it was next to at the same side and size,
  else into an empty grid, else floating (or into the first group, for a type that can't float).
  Several panels out at once come back, in any order, to the layout they left. Closing the window,
  its **"Return to desktop"** button, `returnPanel`, the main page unloading and `<ndd-desktop>`
  being destroyed all bring it back; `minimizePanel` and the dock actions bring it back first, then
  apply. `floatPanel` and `maximizePanel` are ignored while it is out.
- **`saveLayout()` writes a popped-out panel at the place it would come back to**, without the flag,
  so the saved layout is the one from before it left, in the same format (rdd and vdd read it).
  `PanelInfo.poppedOut` is runtime only, and stripped from a loaded layout.
- **`<ndd-desktop [popoutUrl]>`:** a same-origin page of the app for the window, resolved against
  the main page's `document.baseURI`, so a relative URL respects `--base-href` (some embeds, a
  YouTube player for one, refuse to play in a blank window). A page that can't be read or doesn't
  load within 10 s sends the panel back.
- **The page's styles in the window:** every `<link rel="stylesheet">` and `<style>` of the head, in
  order (Angular's component styles among them), `adoptedStyleSheets` as text, and `<html>`'s and
  `<body>`'s attributes, classes and inline CSS variables, kept in step as they change. The frame is
  also `.ndd-workspace`, with the workspace's colour scheme, skin and animation switch, and stays
  hidden until the copied sheets have loaded (3 s at most).
- **`<ndd-desktop [popoutWrapper]>`:** a component type (`PopoutWrapper`: the inputs `window` and
  `document`, and an `<ng-content />`) around every panel's content and every managed widget's (and,
  in a pop-out, around its frame, a built-in context menu and the toasts shown there), given the
  `window` and `document` it is in. What its `providers` provide reaches the content, so a CSS-in-JS
  library that inserts its rules with `insertRule` can keep one cache per document. There for the
  panel's whole life while `popOut` is on, so nothing is re-created; read when each panel is
  created. New type: `PopoutWrapper`.
- **`injectPanelWindow()` → `Signal<PanelWindow>`:** the `window` and `document` the panel is shown
  in, for listeners, `requestAnimationFrame`, `devicePixelRatio` and `matchMedia`.
  **`injectPanel().isPoppedOut`**, a `Signal<boolean>`. New type: `PanelWindow`.
- **zone.js:** each pop-out is given zone.js's own `EventTarget` patch as soon as it opens, so a
  listener added on its window or document runs in the Angular zone, as on the page; the library's
  closed-window poll and style observers run outside the zone. Zoneless apps need nothing.
- **Widgets in their own window:** `injectFloatingWidgets().popOut(id)` → `PopOutResult`,
  `ManagedWidget.canPopOut`, `injectWidget().isPoppedOut` (a `Signal<boolean>`), and
  `WidgetMenuContext.canPopOut`, `.isPoppedOut` and `.popOut()` for the app's own "Open in new
  window" item (there is no built-in one). From the panel it leaves and goes into the window as one
  move (one `onWillMove` / `onMoved` pair, `onMoved` at the window's size). In the window its frame's
  title icon opens its `titleMenu` (`.ndd-popout-frame__icon--menu`, a menu glyph without an icon),
  and **"Back into the panel"** or closing the window puts it back. It can pop out from its owner's
  window when that panel is out itself (rdd 7.12.1). While out, `location` stays `'floating'`.
- **Focus across windows:** a click or focus inside a pop-out makes its panel the active one (the
  frame carries `data-ndd-focused`); Escape closes the topmost menu or flyout of the window it was
  pressed in. The taskbar lists panels in their own window with a marker
  (`.ndd-taskbar-item--popout`, `data-ndd-taskbar-popout`, `.ndd-taskbar-item-popout-marker`); a
  click brings the window forward.
- **The library's context menu, toolbar flyout and toolbar search dropdown open in the window they
  were opened from,** place and clamp themselves in it, and close when it closes. In the page
  nothing changes.
- **Toasts show in the window the user is in,** stay there, and go when it closes; `maxVisible`
  counts every window's. `<ndd-toasts>` renders one container per window.
- **Events** `panel:popping-out` and `panel:returning` (`{ id }`), just before each move, and
  `panel:popped-out` (`{ id, window }`) and `panel:returned` (`{ id }`), once the panel is laid out in
  its new place. In `BuiltInEvents`. Popping out, and coming back into the grid, also publish
  `layout:changed`.
- **Messages** `popOutWindow`, `returnToDesktop`, `backIntoPanel`, `popOutBlocked` and
  `inOwnWindow` (ids `ndd.popOutWindow`, …). An app that types its table as
  `Record<MessageKey, string>` must add them.
- **CSS hooks:** `.ndd-popout-frame` (`data-ndd-popout`, `data-ndd-popout-kind="panel" | "widget"`)
  with `__header`, `__icon`, `__icon--menu`, `__title`, `__return` (also `.ndd-custom-tab-btn`) and
  `__body`, and the wrapper's `.ndd-popout-wrapper` / `.ndd-popout-wrapper__content`
  (`display: contents`), in `src/styles/parts/26a-popout.css`; the taskbar's in
  `src/styles/parts/06-taskbar.css`.
- The demo: `popOut: true`, the Leaflet map can open in a new window (it zooms there but doesn't
  drag-pan, a Leaflet limit), the Cameras table's menu has "Open in new window", and
  `projects/demo/public/popout.html` is the window's page.

### Fixed

- **A managed widget's in-panel title icon opened its menu at the page's corner from the keyboard.**
  Enter or Space on the icon now opens the `titleMenu` below the icon, on its first item, in the
  icon's own window.
- **An `svg` or `img` in a floating window's title icon is drawn at 14 × 14** (`.ndd-panel-float__icon`),
  as in a tab's icon slot, so an SVG with only a `viewBox` shows instead of collapsing to nothing. A pop-out frame's title
  icon (`.ndd-popout-frame__icon`) is the same 14 × 14 box, so an icon that takes its size from its
  box (a `mat-icon` set to `width/height: auto`, an SVG with only a `viewBox`) can't grow the frame's
  header (rdd 7.12.2).

### Tests

- Ported from rdd 7.12.1 by way of vdd 1.14.0, every id behind an `X` (`PO` was already an ndd id):
  `test/components/document-aware.spec.ts` (XDA1–XDA20 and XDA11b, 45 tests), `test/store/pop-out-store.spec.ts`
  (rdd's store cases, the full 1,332-case return matrix XPO37, XPO44, and XPON1–XPON9; 122),
  `test/components/pop-out-windows.spec.ts` (rdd's window cases; 53),
  `test/components/pop-out-styles.spec.ts` (XPS1–XPS9, XPSN1–XPSN3; 17),
  `test/components/popout-wrapper.spec.ts` (XPW1–XPW6, XPWN1–XPWN2; 19),
  `test/components/pop-out-chrome.spec.ts` (XPC1–XPC5, XPCN1–XPCN2; 20),
  `test/components/pop-out-widgets.spec.ts` (XWG1–XWG14, XWG2b, XWG9b, XWGN1–XWGN6; 42),
  `test/components/pop-out-focus.spec.ts` (XPF1–XPF6 and XPF4b; 20) and
  `test/components/pop-out-from-pop-out.spec.ts` (XFP1–XFP7, XFP6b; 8). 346 new tests, 1,442 in
  all. Every new test was mutation-checked against the line it covers.
- **The M19 browser gate** (`scripts/gates/browser/m19.mjs`), 17 cases in real Chrome with real
  child windows, each zoneless and with `?zone`: out and back, closed by the user, `popoutUrl`, two
  neighbours in both orders, blocked, a pop-out from a pop-out (after a 5.5 s wait, its `opener`
  checked), the four events, the styles under a skin in both schemes, the wrapper with a runtime
  CSS-in-JS stand-in, the title icon's size (rdd 7.12.2), the return button, zone.js in the child, a widget out and back, its menu, a
  widget from its owner's window, focus across windows, and `focusPanelWindow` with the `hasFocus`
  recipe.
- **M19 rules** (`scripts/gates/m19.mjs`): the release files, ADR 0019, chapter 15 and the API
  reference, PARITY's 7.12.x trace and the new spec files; with self-test seeds. M19 joins
  `gate:release`. M15's chapter count is 15.

### Documentation

- A new chapter, **[15. Pop-out windows](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/manual/15-popout-windows.md)**: turning it on and the
  warnings; `popOutPanel` / `returnPanel` and every reason in order; the gesture rule; `popoutUrl`,
  its page and `--base-href`; where a panel comes back to; saving; styles, Angular component styles
  (`ShadowDom` not covered) and the CSS-in-JS `popoutWrapper` recipe with its context by injection;
  `injectPanelWindow()`; change detection and zone.js; what reloads and the canvas pattern; widgets;
  focus and the taskbar; toasts; the events; testing with Playwright (the `hasFocus` stub, the 5 s
  activation trap); the limits (Leaflet drag-pan, LuciadRIA's keyboard); the message keys; and the
  differences from rdd and vdd. Updated: panels (3), layout (4), persistence (5), the overlay (7),
  overlays and toasts (8), theming (10), i18n (11), migration (12: the five message keys), API
  reference (13) and widgets out of the panel (14); the manual index and the README.
- `PARITY.md`: the rdd 7.12.x API map, the trace and test map (each rdd case not ported, with its
  reason), and where ndd differs. [ADR 0019](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/decisions/0019-popout-windows.md) records the
  decisions: the zone.js patch, the registry owned by the desktop, the frame portalled into the
  child's body, the wrapper as a component type with its context by injection, and the rest.

## [1.11.1] — 2026-11-20

**Parity: react-dockable-desktop 7.11.0** (vue-dockable-desktop 1.13.0). An Angular-only fix; rdd and
vdd don't create components on a library element, so they have nothing to port.

### Fixed

- **A panel or managed widget whose component declares static host classes kept its full size.**
  The component is created on a library element (`createComponent(…, { hostElement })`), and
  Angular writes a static `host: { class: '…' }` as that element's `class` attribute, replacing
  what was there. So the content element lost `ndd-panel-float__content` (since 1.11.0) or
  `ndd-panel-content` and the kind's `className` (since 1.7.0), and with them
  `width: 100%; height: 100%`: content that fills its widget or panel no longer did. The library's
  class and the kind's are now added after the component is created, beside the component's own.
  Reported by MapEvolution.

### Documentation

- Chapter 14: the content element is the component's host, so the component's own tag is not in
  the page; tests and styles that found the content by its selector should use the class.

## [1.11.0] — 2026-11-20

**Parity: react-dockable-desktop 7.11.0** (vue-dockable-desktop 1.13.0 made the same port). Widgets
that can leave their panel: a managed floating widget (`injectFloatingWidgets()`) can be docked
beside its panel, become a tab in its group, or float as a window of its own, and come back, without
its component being re-created: its state, a canvas and its WebGL context, and a playing `<video>`
all survive. It stays owned by its panel (`injectPanel()` inside it is still the owner). Its
placement can be saved and restored, and iframes can be kept from reloading as panels and widgets
move. rdd 7.11.0 is its two pre-releases (next.0, next.1) plus two fixes; this release ports all of
it at once. Same names as rdd and vdd, with `ndd` where they say `rdd` / `vdd`. Guide:
[Widgets out of the panel](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/manual/14-widgets-out-of-the-panel.md). Additions only: an app that
uses none of it sees no change, apart from the points under **Changed**.

### Added

- **`injectFloatingWidgets().move(id, to)` and `.location(id)`: a managed widget can leave its panel
  and come back.** `to` is a `WidgetTarget`: `{ to: 'docked', position, size? }` beside its owner
  panel, `{ to: 'tabbed' }` in the owner's group, `{ to: 'floating', rect? }` (without a `rect`,
  where the widget is on screen, at its size), or `{ to: 'panel' }` back to where it last was in the
  panel. `location()` reads signals, so it is reactive.
  - Out of the panel it is a workspace panel of its own, `'<ownerId>/<widgetId>'`, with the widget's
    title and icon: the user can move, minimise and close it like any other, and it appears in
    `getOpenPanelIds()`, the taskbar and the panel events, but never in `saveLayout()`.
  - The component is created once, on its own element, with the overlay's injector, so it keeps
    its state and every injection from its owner wherever the element goes.
  - **`move()` returns a `MoveResult`** instead of throwing; a refusal (`not-open`,
    `owner-not-docked`, `owner-not-kept-alive`, `no-workspace`) changes nothing.
  - **Closing it in the page closes the widget:** the × on its tab or title bar, its menu's Close,
    or `closePanel()` on it. So do `close(id)`, `closeAll()` and the owner panel closing. The owner
    hidden or minimised leaves it out and on screen; `loadLayout()` sends it back into its panel.
  - New types: `WidgetTarget`, `WidgetLocation` (`'panel' | 'docked' | 'tabbed' | 'floating' |
    'minimized'`) and `MoveResult`.
- **`ManagedWidget.canDock` and `.canFloat`:** whether the user may dock or float the widget out of
  its panel; out of it, they are its panel's rules for drags and drops (with your `canDrop`). Both
  default to `false`, restrict the user only (`move()` always works), and change with another
  `open()`.
- **`ManagedWidget.titleMenu(w)`:** the widget's menu, in your own words. It is given a
  `WidgetMenuContext` (`{ id, location, canDock, canFloat, move, close }`) and returns
  `ContextMenuItem[]`, built each time the menu opens.
  - In the panel, the title icon becomes a button that opens it (`.ndd-panel-float__menu`; a menu
    glyph without an icon). From the keyboard it opens on the first item.
  - Out of the panel, the items lead its tab's menu (before Minimize and Close) and its floating ⋮
    menu (before Close). The built-in Float isn't offered there: your items replace it.
  - The tab's icon opens the same menu as a right-click on the tab (`.ndd-workspace-tab-icon--menu`,
    a menu glyph when it has no icon); floating, with a `titleMenu`, so does the title bar's icon
    (`.ndd-window-title-icon--menu`). Both are `aria-hidden` pointer affordances, like the tab's ×;
    the keyboard has the tab's menu key and the window's ⋮ button. With your own `nddTabContent`,
    the tab's icon is yours.
  - New type: `WidgetMenuContext`.
- **`injectWidget()`:** inside a managed widget's content (and anything created inside it), the
  widget's own side; `null` elsewhere. It returns a `WidgetHandle`: `id` and `ownerPanelId`, plain
  values; `panelId` (its own panel's id while it is out of the panel, else `null`) and `location`,
  both `Signal`s; `onWillMove(cb)`, just before its element moves to another container, and
  `onMoved(cb)`, once it is there at its new size. Both return their unsubscribe function and are
  also unsubscribed when the injecting component or context is destroyed. Neither runs for a close
  or a refused move. New type: `WidgetHandle`.
- **`injectFloatingWidgets().placement(id)` and `open(id, { placement })`: a widget opens where it
  was after a reload.** A `WidgetPlacement` is opaque, versioned, plain JSON, the same as rdd's and
  vdd's. It records where the widget is in the panel (corner, stretch, docked or free, size) or out
  of it, with where it goes back to. A free position is kept from its nearest corner and mirrors in
  RTL. It applies on the first open of an id only; a value that can't be read uses the config's
  `anchor`, size and `stretch`; a valid one is clamped into the panel, and in a panel with no size
  yet a free position waits until it is shown. Out of the panel, the widget moves out after it
  opens; refused, it stays in. `placement()` is `null` for a widget that isn't open. New type:
  `WidgetPlacement`.
- **`focusPanel(id, { restore: true })`:** also restores a minimised panel before focusing it, with
  `restorePanel`'s events. A second overload; `focusPanel(id)` behaves as before.
- **`updatePanelProps(id, props | (prev) => next)`:** replaces an open panel's props, or derives
  them. Every input the component declares is set again, `serializable` is re-checked, and
  `layout:changed` is published. Nothing for a panel that isn't open, or for a managed widget's own
  panel.
- **`preserveEmbeds`**, on a panel type's `defaultOptions` and on a managed widget: an `<iframe>`
  inside doesn't reload when the panel or widget moves. The element is moved with `moveBefore()` in
  Chrome and Edge 133+ and Firefox 144+; in Safari an iframe reloads as before. Off by default. A
  widget with it also moves its owner panel's element this way. Because Angular removes a destroyed
  view's DOM before any destroy hook runs, a state change that can destroy a slot parks the marked
  elements first (after the action's writes, before change detection) and puts them back after the
  render; an app that calls `ApplicationRef.tick()` synchronously in the same task renders before
  the park, and the iframe reloads.
- **`PanelInfo.owner` and the `PanelOwner` type** (`{ panelId, widgetId }`), on a widget's own
  panel. Its component is the reserved `'ndd:widget'`: it exists only at runtime, is never written
  by `saveLayout()` (nor reported as excluded), and a hand-made layout or `initialState` naming one
  loads without it.
- **A widget's panel brings its owner's contribution:** while it is the active panel,
  `injectActiveContribution()` gives the owner's, so the owner's toolbar items and sidebar tabs stay.

### Changed

- **A widget opened with `injectFloatingWidgets().open()` is created by the overlay, at once, on its
  own element:** `div.ndd-panel-float__content`, the only child of `.ndd-panel-float__body`, with
  `width: 100%; height: 100%`, instead of by `*ngComponentOutlet` inside the frame on the next
  render. `open()` now creates the component synchronously. Content laid out with `height: 100%`
  fills the widget as before, and the body still scrolls. CSS that targets the body's direct child
  (`.ndd-panel-float__body > …`) no longer matches; drop the `>` or target your own class. The
  content can no longer inject the frame (`NddFloatingWidget`); `injectPanel()`, the overlay's
  providers and everything above them resolve as before. Inputs are still set only when they
  change, and one left out of a re-open is set to `undefined`. `<ndd-floating-widget>` in a
  template is unchanged.
- **A managed widget's whole placement now lives in the overlay's store:** docked or free, its free
  position and its size, as well as the anchor and stretch it held already. Its size is seeded once
  from `width` / `height`: a re-open with other values no longer resizes a widget the user had not
  resized.
- **A pointerdown anywhere in a managed widget's content brings it to the front,** even when the
  content stops the event's propagation (a map canvas often does).
- `'panel:opened'` and `'layout:changed'` also fire when a widget moves out of its panel
  (`component: 'ndd:widget'`), and `'layout:changed'` for `updatePanelProps()`.

### Docs

- A new chapter, **[14. Widgets out of the panel](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/manual/14-widgets-out-of-the-panel.md)**,
  including "Content with its own view" (a map keeps its camera through the move hooks; a chart
  keeps its visible range on every size change) and the `<video>` note. Updated: the overlay (7),
  panels (3: `preserveEmbeds`, `updatePanelProps`, reserved `ndd:` keys, a widget's panel menu),
  layout (4: `focusPanel` restore, `getOpenPanelIds`, the user's rules out of the panel, events),
  persistence (5), contributions (9), theming (10: a widget's tab content, styling a widget's
  panel), migration (12) and API reference (13) chapters; the manual index and the README. The M15
  gate now expects 14 chapters.
- `PARITY.md`: the rdd 7.11.0 API map, trace and test map, and where ndd differs (§4.4): content
  created imperatively with the overlay's injector; signals on `WidgetHandle`; a reactive
  `location()`; `location` inside `onWillMove` during a user's move; the menu glyph on a tab with no
  icon; the size seeded once; each cache's own hidden store and when `preserveEmbeds` parks.
- The demo's main map has a **Cameras** table toggle: a managed widget whose title menu docks it
  below the map, opens it as a tab or floats it, and brings it back; its rows pan the map wherever
  it is.

### Tests

- Ported from rdd 7.11.0 through vdd 1.13.0, names kept: `test/store/hosted-panels.spec.ts`
  (HP1–HP8, 23 tests), `test/components/widgets-out.spec.ts` (WO1–WO8, WO17–WO19, WO21; 42),
  `test/components/widgets-out-menus.spec.ts` (WO9–WO16, WO20, WO22, WO23; 37),
  `test/core/widget-placement.spec.ts` (WP1–WP6; 11), `test/components/focus-props-embeds.spec.ts`
  (FE1–FE4; 19), and PO36–PO39 in `test/components/panel-overlay.spec.ts` (11, with a detach probe
  in PO37). 1,093 tests in all.
- The M11 browser gate gains six 7.11 sections in real Chrome: managed content fills its body and a
  press in it raises the widget; out of the panel and back with the same element and state; the
  title menu in the panel, on the hosted tab and on the floating title bar; `onWillMove` sees the
  old size and `onMoved` the new one; placement; and `preserveEmbeds` (an iframe that keeps its
  document). The M13 tour renders a widget out of its panel, so its new classes are swept and
  axe-checked. The M12 rule accepts the owner lookup on the active contribution.

## [1.10.0] — 2026-11-18

**Parity: react-dockable-desktop 7.10.1** (rdd 7.10.1 was internal and brought rdd in line with what
ndd already did, so it needs nothing here; vue-dockable-desktop 1.12.0 made the same port).
Adds rdd's per-panel icons: a docked or floating panel can change its icon. Same names as rdd and vdd.

### Added

- **`injectPanel().setIcon(icon)` now works in docked and floating panels.** It changes the panel's
  tab, floating title bar and taskbar button, and the `icon` an `nddTabContent` template receives;
  until now it only worked in modals and side panels, and warned "outside a panel container"
  elsewhere. It runs untracked, like `setTitle`, so calling it from an `effect()` is safe.
- **`workspace.setPanelIcon(id, icon | null)`** does the same from outside the panel; `null` goes
  back to the registration's `defaultOptions.icon`. An unknown id does nothing, setting the icon a
  panel already has changes nothing, and it publishes no event.
- **`PanelInfo.icon`**: the runtime icon, readable as `state().panels[id].icon`. It is never written by
  `saveLayout()` (the saved JSON is byte for byte what it was without one), and `loadLayout()` keeps
  it for a panel that stays open with the same component. An `icon` in a hand-made layout, loaded or
  given as `initialState`, is dropped.
- The taskbar's fallback is unchanged: runtime icon, else the registered one, else
  `defaultPanelIcon`. Tabs and title bars still show no icon for a panel that has neither.

### Docs

- Panels (Chapter 3): **Changing the icon**. Theming (Chapter 10) and the API reference: the new
  `icon` meaning in `TabContentProps`, `setPanelIcon`, `PanelInfo.icon`. `PARITY.md`: the trace, and
  `setPanelIcon` in the actions list.

### Tests

- `test/components/panel-icon.spec.ts` (10 tests): the tab, floating title bar and taskbar icon
  change and `null` restores the registered one; a panel with no registered icon gets one;
  `nddTabContent` receives it; an unknown id and the same icon change no state;
  `injectPanel().setIcon` in a workspace panel, with no standalone warning; `saveLayout` writes no
  icon and is byte-identical; `loadLayout` keeps it for a panel still open with the same component
  and drops it when the component changed; a hand-made `icon` is dropped. All 10 mutations of the
  code they cover fail them.

## [1.9.0] — 2026-10-07

**Parity: react-dockable-desktop 7.10.0** (vue-dockable-desktop 1.11.0 made the same port). Your own tab
content, and an opt-in typed panel registry. Both opt-in: without them nothing changes. Same names as
rdd and vdd.

### Added

- **`<ng-template nddTabContent let-tab>` inside `<ndd-desktop>`: your own tab content.** It replaces
  what's inside every tab in the grid: the icon, the title and the dirty marker. `let-tab` is a
  `TabContentProps`, typed in the template: `{ panelId, component, title, icon, dirty, selected,
  focused }`, with `title` already formatted and `icon` the registration's (or `undefined`), so the
  built-in look is one line to start from. Branch on `component` for a per-kind look. The tab itself
  stays the library's: dragging, keyboard navigation, `role="tab"`, its context menu, state
  attributes and classes, and the close button. Floating-window title bars and the taskbar are
  unchanged. New: `NddTabContentTemplate`, types `TabContentProps`, `TabContentContext`.
- **`definePanels()`: a typed panel registry, opt-in.** Wrap the `panels` map in `definePanels({…})`
  and the workspace `createWorkspace` returns has a typed `openPanel`: only registered names are
  accepted, and `inputs` is checked against that panel's signal inputs (`input()`, `input.required()`,
  `model()`; a `loadComponent`'s too), without `panelId`. It returns its argument unchanged; the
  typing is compile-time only. A component with no signal inputs stays untyped. With typed events
  too, pass both: `createWorkspace<typeof panels, AppEvents>({ panels })`. `injectWorkspace()` stays
  untyped. A plain map keeps its types exactly. New types: `TypedWorkspace`, `PanelMap`,
  `PanelInputsOf`.

### Tests

- `test/components/release-c.spec.ts` (10 tests): the tab content (built-in without it, replaced
  with it, every field, live updates, every group of a split, dragging by the content, floating
  title bars unchanged) and the typed registry, whose `@ts-expect-error` checks compile with the spec.
- **The non-vacuity sweep stubs a module with overloads.** An overload signature has no body, and
  the stubber used to take the next function's brace for it, breaking the stubbed copy, so the
  module was reported as unguarded. It now skips signatures that end in `;`; `gate:selftest`
  covers it. Found on `createWorkspace`'s new overload.

## [1.8.0] — 2026-10-06

**Parity: react-dockable-desktop 7.9.0** (vue-dockable-desktop 1.10.0 made the same port). Control over
where users can move panels: per-kind rules and an app-wide veto, all opt-in. Without them nothing
changes, and the app's own calls are never restricted. Same names as rdd and vdd.

### Added

- **`canFloat` and `canDock` per kind**, next to `canDrag`, `canMinimize` and `canClose`.
  `canFloat: false` keeps a panel in the grid: a tab drag can't end in a floating window, and
  "Float Window" and the taskbar's "Maximize" are hidden. `canDock: false` keeps a panel floating:
  dragging it offers no group, tab or edge targets.
- **`canDrop`, an app-wide veto.** `createWorkspace({ canDrop: ({ panelId, component, to }) => boolean })`
  is asked for every place a dragged panel could go, and for the "Float" and "Maximize" menu items;
  `to` is a `PanelDropTarget` (a group, an edge, or a float). A forbidden target isn't offered, and
  it's asked again at release. Positions and corners are the ones the move applies, mirrored under
  RTL. If it throws, the move is allowed and the error is logged. New types: `PanelDrop`,
  `PanelDropTarget`.
- Both apply only to what the user does; the app's own calls always work.
- **`startPointerDrag` takes an optional `onCancel`**, called instead of `onEnd` when the drag is cut
  short (see Fixed).

### Fixed

- **A drag built on `startPointerDrag` could outlive its gesture.** It ended only on pointerup or
  pointercancel, so a window losing focus mid-drag, or the dragged element being removed (an overlay
  widget closed during its own drag), left its listeners attached and its classes on the page. It
  now also ends on window blur and on a lost pointer capture (listened for on the document, where
  browsers fire it). The splitters, window resize handles, sidebar resizer and overlay widgets use it.
  A floating window's title-bar drag now passes `onCancel` to disarm its drop, which replaces the
  1.3.1 workaround (its own blur listener and a synthetic pointercancel); dragging a window and
  losing focus still never docks it, now also when the capture is lost.

### Docs

- Layout (Chapter 4): **Controlling where users can move panels**. Panels (Chapter 3) and the API
  reference: the new options. `PARITY.md`: the rdd 7.9.0 trace across all three editions.

### Tests

- `test/components/release-b.spec.ts` (14 tests): `canFloat` (no float on nothing, no corners, the
  menus, the app's `floatPanel` still works), `canDock` (no group or edge targets, only corners),
  `canDrop` (its argument, vetoed zones and edges not offered, RTL positions, tab insertion into a
  vetoed group, rules changed mid-drag for a zone and a tab insertion, a throwing `canDrop`, no rules
  meaning every target), and `startPointerDrag` ending on blur and on a lost capture. All 16 rules and
  safety layers were seen failing with them broken. `api-surface.json` gains the two types.

## [1.7.0] — 2026-10-06

**Parity: react-dockable-desktop 7.8.0** (vue-dockable-desktop 1.9.0 made the same port). More
control over how the desktop looks and where panels open, all opt-in: without the new options,
nothing changes. Same names as rdd and vdd, in Angular's idiom.

### Added

- **Your own empty-workspace view.** `<ng-template nddEmptyWorkspace>` inside `<ndd-desktop>`
  (`NddEmptyWorkspaceTemplate`) is shown while no panel is docked, in place of the built-in
  message: a welcome screen, a logo, "Open a file" buttons. Floating windows still show over it,
  and a window can still be dropped onto it to dock. Empty groups inside a split keep the built-in
  message.
- **Open a panel beside another.** `openPanel(id, component, { dockTo: { panel, position, size } })`
  docks a new panel as a tab in that panel's group (`position: 'center'`) or in a new group split
  off on one side, taking `size` (0.1–0.9) of the split. It wins over `initialTarget`. If the
  target isn't docked, the panel is placed as usual, with a development warning.
- **State attributes for your CSS.** Tabs carry `data-ndd-selected`, `data-ndd-focused` and
  `data-ndd-dirty`; floating windows carry `data-ndd-focused` and `data-ndd-maximized`. Each is
  present only while it is true. The existing classes are unchanged.
- **Per-kind classes.** `className` and `tabClassName` in a kind's `defaultOptions` add your class
  to every panel of that kind (on its content element, which moves with it) and to its tab.
- **`keepAlive: false`**, per kind: the component is destroyed while the panel is an unselected tab
  or minimised, and created afresh when shown (a lazy kind loads its chunk once). Its own state is
  lost each time; in such a panel `DestroyRef` callbacks mean hidden, not closed, and a guard it
  registered with `onBeforeClose` is inactive while it is destroyed, though its dirty flag still
  applies. The default is unchanged. Recorded as
  [ADR 0018](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/decisions/0018-opt-in-unmount-while-hidden.md), which amends 0002 for kinds that
  opt in.

### Docs

- Theming (Chapter 10): **Your own empty-workspace view**, **Styling by state and by panel kind**,
  and **Using it with Angular Material, PrimeNG, Bootstrap or Tailwind**: dark mode, the library's
  z-index layers, and two stacking cases. One is new to the manual: Angular Material's CDK overlay
  container (z-index 1000) sits below the floating windows, so its popups opened from a floating
  window appear behind it; one CSS rule fixes it. Layout (Chapter 4): **Opening beside another
  panel**. Panels (Chapter 3): the new registration options and **Freeing a hidden panel**.
  Concepts (Chapter 2) notes the `keepAlive: false` exception. API reference: the template.
- `PARITY.md`: the rdd 7.8.0 trace, across all three editions.

### Tests

- `test/components/release-a.spec.ts` (15 tests): the empty-workspace template (shown and gone as
  panels dock and close; empty groups inside a split keep the built-in message), the state
  attributes on tabs and windows, `dockTo` (sides, centre, size clamping, winning over
  `initialTarget`, the fallback and its warning, no effect on an open panel), the per-kind classes
  (also after floating), and `keepAlive: false` (destroy and fresh creation, the default unchanged,
  no leak over 50 hide/show cycles). Each was seen failing with its feature broken.
- `api-surface.json` gains `NddEmptyWorkspaceTemplate`.

## [1.6.1] — 2026-10-05

**Parity: react-dockable-desktop 7.7.1** (vue-dockable-desktop 1.8.1 made the same port).
Two desktops on one page no longer strip each other's skin.

### Fixed

- **Destroying one desktop stripped `<html>` of the other's skin, animations opt-out and stacking
  base** (`data-ndd-skin`, `ndd-no-animations`, `--ndd-z-base`), and each desktop overwrote the
  other's while both were mounted. The most recently mounted desktop now decides these, and
  destroying it hands them back to the others instead of removing them. Chrome rendered into
  `document.body` (menus, toasts, flyouts, modals) therefore follows the newest desktop's skin when
  two desktops use different skins.

rdd 7.7.1 also fixed panel DOM, sizes and lifecycle handlers shared between workspaces. None of it
applied here: ndd's `PanelHost` has been per desktop from the start.

### Tests

- `desktop.spec.ts`: two desktops under their own `provideDockableDesktop()` — the newest wins and is
  handed back on destroy, and an older desktop's skin change stays underneath. Both fail on 1.6.0.

### Internal

Faster checks, the same checks. Nothing in the published package changes.

- **`npm run verify`** — types, lint, the unit suite and the stub sweep for only the modules
  changed since `HEAD`, about a minute: the check to run while working. **`npm run gate:release`** —
  `npm run gate -- M13 M14 M15 M16 M17 M18`, one pass: the check to run before a release.
- **One release pass, no repeated work.** Several milestones in one `npm run gate` call share one
  standing gate, and a sub-gate that already passed in the same call is not run again — M15
  re-ran every browser gate M13 had just run, plus the consumer smoke, the round trips and the vdd
  differential. A sub-gate that failed is never reused, nothing is reused outside such a call, and
  every run is listed with its time in `artifacts/gate-runs.jsonl` (`scripts/gates/lib/subgate.mjs`;
  three selftest cases, each seen failing with its rule broken).
- **The full non-vacuity sweep runs in parallel**, in copies of the workspace (three by default),
  never in the real source tree, so an interrupted sweep can no longer leave a stubbed file behind.
  Each copy first runs the unstubbed suite, which must be green. Every module still gets its own
  full run of the suite, and all 53 verdicts matched the serial sweep's.
- **The consumer smoke reuses the app `ng new` generates** for the same CLI version, for up to a
  week (`NDD_CONSUMER_FRESH=1` forces a fresh one; CI always starts fresh). The tarball install, the
  quick start, the build, the server render and the browser still run every time; a library made to
  throw still fails it.
- **The branding gates wait for the page to be still instead of sleeping**, with the old sleep as
  the ceiling; the wait after the pointer leaves a control stays fixed, since the timers it starts
  are invisible to such a check. M17 checks its three corner scales on one page per scene, and no
  longer runs the hover walk for corners, which never read it. M16 captures a scene twice only for
  an unexpected difference. Rewriting both baselines with the new code gave byte-identical fixtures,
  and a corner changed in the stylesheet still fails M17 at every scale.
- **The baselines key elements by library class, not position**, so a new wrapper element no longer
  renames everything after it. Both fixtures were regenerated once: every scene has the same
  entries with identical values, under the new keys.

### Fixed

- **The demo restyled the library's toolbar and rail buttons globally** (from 1.4.0), which M14
  forbids: its icon-sizing rule began with `.ndd-toolbar-btn`. It now starts from the demo's own
  `.dd-icon`, matching the same elements with the same specificity. No release pass had run M14
  since; `gate:release` does.
- **The stylesheet-sync unit test could time out on a loaded machine** (it starts a node process):
  it now allows 30 s. It was the one test the parallel sweep's control run found failing under load.

| | before | after |
|---|---|---|
| release pass, M13–M18 | 2,892 s (48 min) | 1,212 s (20 min) |
| non-vacuity sweep | 776 s | 349–384 s |
| M17 browser gate | 476 s | 115 s |
| M16 browser gate | 263 s | 186 s |
| M15 | 504 s | 9 s (its sub-gates already ran in the pass) |
| consumer smoke | 207 s | 38 s (cached app) |
| while working | a gate run | `npm run verify`, ≈1 min |

## [1.6.0] — 2026-10-05

**Parity: react-dockable-desktop 7.7.0** (vue-dockable-desktop 1.8.0 made the same port).
Ready-made dialogs: the confirmation shows an icon, a new alert dialog, and both as promises.

### Added

- **`<ndd-confirm>` shows an icon left of its message**: a question mark, coloured by
  `alertType` (info, success, warning, danger) with the toast colour tokens. The new `icon` input
  (an `NddIcon`) replaces it; `icon: null` hides it.
- **`NddAlert` (`<ndd-alert>`)**: a message with a single OK button, for telling rather than
  asking. Its icon follows `alertType`, with the same `icon` override. Inputs: `message`,
  `alertType`, `icon`, `okLabel`, `onSettled`. Focus starts on OK and Enter presses it; Escape, the
  backdrop and the × acknowledge it too, unless the modal is `closable: false`. Button hook:
  `data-ndd-alert-ok`.
- **`injectModals().confirm(options)` and `injectModals().alert(options)`** open those dialogs
  (size `'small'`) and return a promise: `confirm` resolves `true` for the confirm button and
  `false` for cancel or any dismissal; `alert` resolves once it is closed. Option types:
  `ConfirmOptions`, `AlertOptions`.
- **Message keys `confirmTitle`** ("Confirmation") **and `alertTitle`** ("Information"), the
  helpers' default titles. A table typed `Record<MessageKey, string>` needs the two new keys.
- New classes: `ndd-dialog-content`, `ndd-dialog-icon`, `ndd-dialog-icon-{info|success|warning|danger}`.

rdd 7.7.0 also fixed an `RddConfirm` that never answered when dismissed, and one that overwrote
the modal's header icon. Neither applied here: `NddConfirm` already settled on destroy and never
set a header icon.

### Upgrading

- A confirmation now draws a question mark beside its message. Pass `icon: null` to keep the
  old look.
- The line under a confirmation's message is now the border of the new icon row,
  `.ndd-dialog-content`, so it spans the icon too; it was `.ndd-confirmation-message`'s own
  `border-bottom`. A stylesheet that restyled that border should target `.ndd-dialog-content`.

### Tests

- `test/components/dialogs.spec.ts` (ported from vdd's `dialogs.test.ts`): settle-once for every
  exit of both dialogs (Escape, backdrop, ×, `closeAllModals`, `close(id)`, the buttons); default,
  custom and hidden icons; the header icon left alone; alert focus, label and `closable: false`;
  both promise helpers, including that an option left out keeps the input's default. Each
  assertion was seen failing with its code removed.
- M10 checks that `<ndd-alert>` settles on destroy and only once, and requires two of the new
  tests; `alert.ts` and `dialog-icon.ts` join the M10 non-vacuity sweep.
- `stylesheet.spec.ts`: every dialog-icon class has a rule coloured from a toast token, and the
  separator is the icon row's border, not the message's (seen failing with each removed).
- The M16 colour baseline (`scripts/gates/browser/fixtures/m16-branding-baseline.json`, which M17
  also reads) is regenerated on purpose: its scenes include a confirmation, whose message now sits
  in the icon row. Nothing outside that modal changed.

## [1.5.1] — 2026-10-04

**Parity: react-dockable-desktop 7.6.1** (internal restructuring; vue-dockable-desktop 1.7.1 made
the same change). No behaviour, API or visual change.

### Internal

- **The stylesheet is built from area files.**
  `projects/angular-dockable-desktop/src/styles/parts/NN-area.css` (tokens, base, coexistence,
  tabs, grid, taskbar, floating windows, context menu, drop zones, one file per skin, sidebar,
  modals, drawers, RTL, toolbar, panel overlay, toasts, the Angular port's own structure…) are
  concatenated in file-name order into `styles.css` next to them, which is generated and committed,
  and published as `angular-dockable-desktop/styles.css` (the area files are not shipped). The
  published stylesheet is byte-identical to 1.5.0 apart from a header comment. To change a style,
  edit the area file and run `npm run css` (or `npm run css:watch`); `npm run css:check` and a unit
  test fail if `styles.css` is out of date. The gates read `styles.css` as before.

### Tests

- The M16 colour baseline (`scripts/gates/browser/fixtures/m16-branding-baseline.json`, which M17
  also reads) is regenerated for 1.4.0's intended toolbar changes (toggle "on" colours and edge,
  the new tokens, the vscode/macos light-mode hover), which 1.4.0 shipped without refreshing it.
  Nothing in this release changes a colour.

## [1.5.0] — 2026-10-04

**Parity: react-dockable-desktop 7.6.0** (vue-dockable-desktop 1.7.0 made the same port).
Context menus open with nothing highlighted, the same every time.

### Changed

- **A context menu opens with focus on the menu itself, no item highlighted.** It used to focus
  its first item, and whether the browser then drew a focus ring depended on the user's previous
  interaction: a menu opened from script (a map library's right-click calling `showContextMenu`,
  say) showed a ring after a page load or a key press and none after a mouse click. ArrowDown
  reaches the first item and ArrowUp the last.
- **Menus opened from the keyboard still start on their first item**: a keyboard `contextmenu`
  event (the ContextMenu key or Shift+F10, which report no pointer position), a button menu opened
  with Enter or Space (the floating window's ⋮), and `initialFocus: 'first-item'`.

### Added

- **`initialFocus?: 'menu' | 'first-item'`** on `ShowContextMenuOptions`
  (`workspace.showContextMenu`, `injectContextMenu()`).
- **`--ndd-context-menu-focus-ring`**: the outline on a menu item with keyboard focus, by default
  `--ndd-focus-ring` (the skin's accent). Both are now documented in the theming chapter. They are
  read with a fallback rather than declared: a value declared on `:root` would be computed there
  once and stop following the skin's or your brand's accent.

### Fixed

- **Menu items drew the browser's default focus ring** instead of the skin's.

### Upgrading

- Nothing to change for menus opened with the mouse or from script. If you open a menu from your
  own keyboard shortcut, pass `initialFocus: 'first-item'` so it starts on an item.
- Tests that expected the first item to have focus right after `showContextMenu` should press
  ArrowDown first, or open the menu with `initialFocus: 'first-item'`.

### Tests

- `context-menu.spec.ts`: the menu itself is focused on open; ArrowUp from it; `initialFocus`;
  keyboard and mouse `contextmenu` events; a keyboard click on a button menu. Each was seen
  failing with its part of the fix removed.
- The M8 browser gate checks the new opening deliberately (an intended behaviour change): the
  menu is focused with no item highlighted, ArrowDown reaches "First", ArrowDown and Enter run
  "Second", and `initialFocus: 'first-item'` opens on "First".

### Documentation

- Overlays chapter: initial focus, the option, keys, the focus ring. Theming chapter: a "Focus
  rings" table. API reference: `ShowContextMenuOptions.initialFocus`. PARITY: N3 updated, a 1.5.0
  table.

## [1.4.0] — 2026-10-04

**Parity: react-dockable-desktop 7.5.0** (vue-dockable-desktop 1.6.0 made the same port).
Toolbar buttons: the library sizes the icon inside its own buttons, and a toggle that is on can be
told from one that is off at a glance, on chrome and over panel content alike. No inputs were added
or removed; everything new is a CSS custom property.

### Added

- **Icon size tokens.** `--ndd-panel-toolbar-icon-size` (`20px`) sizes icons in
  `<ndd-panel-toolbar>` buttons and toggles; `--ndd-chrome-icon-size` (`22px`) sizes them in the
  workspace toolbar and the sidebar rail. Icon fonts follow the button's `font-size`; SVG icons,
  inline or inside an icon component or `<ndd-icon>`, follow the token's width and height, even
  when the SVG has its own `width`/`height` attributes.
- **`soft` chip tokens**: `--ndd-panel-toolbar-btn-bg`, `--ndd-panel-toolbar-btn-bg-hover`,
  `--ndd-panel-toolbar-btn-border`.
- **Workspace toolbar toggle tokens**: `--ndd-toolbar-btn-toggle-active-color` and
  `--ndd-toolbar-btn-toggle-active-border`.

### Changed

- **Panel toolbar "on" state** is a solid chip with a white icon, the same in every
  `buttonVariant`: in dark the accent mixed 65% with black, in light the plain accent. The icon is
  `--ndd-brand-on-accent` when a brand sets it. It clears WCAG's 3:1 non-text contrast. Before, it
  was a 14–15% accent tint.
- **`buttonVariant="soft"`** is a near-opaque chip with a hairline edge, readable over panel
  content. Before, it was a 6% (dark) / 4% (light) wash.
- **Workspace toolbar toggle "on"**: the accent tint goes from 6–8% to 22% (dark) / 16% (light),
  with a 1px accent edge and the accent icon.
- **Icons in toolbar and rail buttons are larger by default**: 20px in panel toolbars, 22px in
  the workspace toolbar and rail.

### Fixed

- **Keyboard focus was invisible on toolbar and rail buttons**: `.ndd-toolbar-btn` and
  `.ndd-sidebar-tab-btn` removed the outline with nothing in its place. They, and panel toolbar
  buttons, show a focus ring for keyboard focus now (`--ndd-focus-ring`, default a 2px accent
  outline), as rdd does.
- **`filled` toggles looked the same on and off**; it now rests on an accent tint with an accent
  edge, and "on" is the solid chip.
- **vscode and macos painted a white hover tint in light mode** on panel toolbar buttons; it now
  applies in dark only.
- **`buttonSize` was documented as the icon size.** It sets the button size.
- The theming chapter no longer claims a coarse-pointer rule enlarges panel toolbar buttons, and
  `NddIcon`'s documentation says where a class string goes (a `<span>` inside `<ndd-icon>`).

### Upgrading

- Remove per-icon sizes inside toolbar and rail buttons: set `--ndd-panel-toolbar-icon-size` /
  `--ndd-chrome-icon-size` instead. An inline `style` size, and a wrapper with its own fixed size
  such as `mat-icon`, still win; give those `width: 1em; height: 1em` (and `font-size: inherit`).
- If you added shadows to keep toolbar icons readable over panel content, remove them and use
  `buttonVariant="soft"` or a `frosted`/`solid` toolbar.
- To restyle "on", set `--ndd-panel-toolbar-btn-active-bg` and `--ndd-panel-toolbar-btn-active-color`
  (recipes in the panel overlay chapter).

### Documentation

- Panel overlay chapter: "Styling toolbar buttons" (what the library owns, icon sizes, variants,
  the "on" tokens, recipes); corrected `buttonSize`.
- Theming chapter: new icon and toggle tokens; panel toolbar defaults updated.

### Demo

- The demo's mask icons follow the icon size inside library buttons (`width/height: 1em`), and a
  "Toolbar Buttons" panel shows every `buttonVariant` in every state over light, dark and busy
  content, with icon-size sliders.

## [1.3.1] — 2026-10-01

**Parity: react-dockable-desktop 7.4.1 fixes** (vue-dockable-desktop 1.5.1 made the same port).
From a review of 7.4.0. No API changes.

### Fixed

- **A message's placeholder was filled only once**: in `'{n} of {n}'` the second `{n}` stayed as
  written. The default formatter (used when you configure no `formatMessage`) replaces every
  occurrence now, in `formatLabel()` and the workspace's `format()` alike — one copy, which the
  workspace calls.
- **A drag survived the browser window losing focus**: after an alt-tab mid-drag, the armed drop
  target, the drop zones and `ndd-dragging-active` stayed, and the next click anywhere docked the
  panel into the zone it had been over. The window losing focus now ends the drag as a
  `pointercancel` does — a tab drag (mouse or touch) and a floating window dragged by its title
  bar alike.
- **Layout repair** also drops a group's panel id that the layout's `panels` doesn't have
  (re-deriving the group's active tab), and gives a split whose sizes don't match its children,
  or aren't finite positive numbers, even sizes — before, a child got `flex-basis: NaN%`. Each is
  reported in the load warning, as the other repairs are; a layout this version saved has neither.
- **A throwing event subscriber stopped delivery to the others**, and the error escaped into the
  action that published — `loadLayout()` stopped before `layout:changed`. Each subscriber's error
  is now logged (`[angular-dockable-desktop] A subscriber to "<event>" threw:`) and delivery
  continues.

rdd 7.4.1's other two fixes were already in place: a restored window's stacking order (the z
counter is raised to the restored windows' in the constructor and in `loadLayout()`), and the
toolbar search aborting its search and clearing its debounce when destroyed.

### Tests

- `review-fixes.spec.ts` (placeholders, layout repair, the event bus) and `drag-blur.spec.ts`
  (window blur during a mouse, touch and floating-window drag, with uninterrupted drags as
  controls), ported from rdd 7.4.1's `Patch741.test.ts` and `DragBlur.test.tsx`. Each was seen
  failing before its fix and again with the fix removed.

## [1.3.0] — 2026-09-30

**Parity: vue-dockable-desktop 1.1.1, react-dockable-desktop 6.3.1, plus react-dockable-desktop
7.2.0–7.4.0's skin branding and field-report fixes** (vue-dockable-desktop 1.5.0 made the same
port). From a consumer's field report: fixed dropdowns inside frosted windows, direction for the
sidebar and toasts, translated titles, and a quieter restore.

### Added

- **Title functions**: a title (a panel's, a window's, a drawer's, a modal's, a widget's) can be
  `() => string`. The library calls it each time it renders the title, so a function that reads
  your locale signal follows a language change on its own — a translated *string* is fixed in the
  language active when the panel opened. A function isn't saved in a layout: the restored panel
  takes the title its type is registered with. `Label` is now
  `string | MessageDescriptor | (() => string)`.
- **The npm package includes this CHANGELOG** (copied into the library project by
  `scripts/sync-package-readme.mjs`, since ng-packagr copies assets only from there).
- **Reduced motion**: the library's own transitions and animations stop when the user has asked
  the system for reduced motion (`prefers-reduced-motion: reduce`), as with
  `[animations]="false"`. Your own are untouched.

### Fixed

- **A `position: fixed` element inside a frosted container was positioned against the
  container, not the viewport** — so a dropdown, popover or date picker of yours inside a
  floating window, a drawer, an overlay widget, a frosted panel toolbar or (in `macos`) a docked
  panel opened in the wrong place, in some skins and not others. A `backdrop-filter` makes its
  element the containing block for fixed content; the frost now sits on each container's
  `::before` (with the background it tints, where the frost saturates). What is drawn is unchanged.
- **`setDirection('rtl')` did not mirror the sidebar or the toasts**: they followed only the
  page's `dir`. They follow the workspace into RTL now, and so does everything inside the sidebar
  (a toolbar, your own chrome); while the workspace is left-to-right they still follow the page,
  as before.
- **A saved window with unusable geometry reached the window's style**: a `NaN` saved as `null`,
  an `Infinity` or a missing size. Such values are replaced on load by the default a new floating
  window gets, with a warning naming the window.

### Tests

- **M18 browser gate** (`scripts/gates/browser/m18.mjs`, real Chrome, both schedulers): a fixed
  child of each of the 7 frosted cases lands on the viewport, and each renders as before within a
  small tolerance; reduced motion stops every library transition and leaves the page's; the
  sidebar and toasts follow `setDirection` and still follow the page while LTR.
- `field-report.spec.ts` (title functions, finite geometry) and `stylesheet.spec.ts` (the
  consumer content contract), ported from rdd 7.4.0.
- The M16 colour and M17 corner baselines compare a frosted container's `::before` as its
  element: where it is drawn changed, what is drawn did not.
- M18 rules (`scripts/gates/m18.mjs`), including that the package's CHANGELOG copy has not drifted.

### Docs

- Theming: Frosted glass and your own overlays; reduced motion under Animations. i18n: title
  functions; the sidebar and toasts follow `setDirection`; **Angular Material and the CDK** — a
  `provideWorkspaceDirectionality()` recipe that keeps the CDK's `Directionality` in step with the
  workspace (the library takes no CDK dependency). ADR 0017; PARITY.md; the plan's M18.


## [1.2.0] — 2026-09-30

**Parity: vue-dockable-desktop 1.1.1, react-dockable-desktop 6.3.1, plus react-dockable-desktop
7.2.0 and 7.3.0's skin branding** (vue-dockable-desktop 1.4.0 made the same port). Branding, part
two: your own surfaces and corner shape on any built-in skin. See
[Your surfaces](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/manual/10-theming.md#your-surfaces) and [Corners](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/manual/10-theming.md#corners).

### Added

- **`--ndd-brand-surface`** and **`--ndd-brand-text`**: set per scheme on `:root`, they replace
  every built-in skin's backgrounds and text — the workspace, panels, tab bar, sidebar, floating
  windows, modals, drawers, the taskbar, toasts, borders and muted text are all derived from the
  two. Set both or neither: with only one set, every skin keeps its own surfaces. A skin keeps
  its shape and effects (macOS's glass, Chrome's tabs, the VS Code accent bar) and each
  translucent surface keeps the skin's own transparency; the accent, status colours and shadows
  are not affected.
- **`--ndd-radius-scale`**: multiplies every corner the library draws — `0` square, `1` each
  skin's own (the default), `1.5` rounder. Circles and pills stay round. It also scales the
  radius tokens you set yourself (`--ndd-panel-float-radius`, `--ndd-panel-toolbar-btn-radius`,
  `--ndd-tab-btn-active-radius`).
- Manual: **Your surfaces** and **Corners** under Brand your app, the corner habit for custom
  skins, and the three variables in the token reference.

### Fixed

- **The workspace-edge drop preview was Bootstrap blue** (`#007bff`) in every skin, instead of
  the skin's accent. It follows `--ndd-accent-color` and `--ndd-brand-accent` now. It shows only
  while you drag a panel to a workspace edge.
- **Colours no token reached**: the dock-target chips, the light-mode outline button (the
  confirm dialog's Cancel) and the frosted panel toolbar painted literal colours in their own
  rules. They read the surface tokens now, and follow a brand surface; unbranded they are
  unchanged.

### Tests

- **M17 browser gate** (`scripts/gates/browser/m17.mjs`, real Chrome, both schedulers): the corner
  radii of every library element and pseudo-element, in all 7 skins × dark/light, match a 1.1.0
  baseline with the scale unset, are `0px` at scale `0` and 1.5× at `1.5`, with circles and pills
  unchanged; with a brand surface set, no colour of any skin's own palette remains — rendered,
  hovered or as a token — the workspace, panel and tab bar stay distinct, and text on panels meets
  4.5:1 (muted 3:1); with only one of the two set, a scene matches M16's baseline. M16's gate still
  holds with no brand set.
- `stylesheet.spec.ts`, ported from rdd 7.3.0: every corner length is scaled and the library never
  declares the scale; every coloured surface reads a derived value first, declared only on `:root`
  and built on the guarded base; no element rule paints a colour of its own.
- M17 rules (`scripts/gates/m17.mjs`). M16's scene helpers moved to
  `scripts/gates/lib/branding-scenes.mjs`, shared with M17. The playground takes `?bs=`, `?bt=` and
  `?rs=`.
- **M16 no longer pins version 1.1.0**: the current version must have its own CHANGELOG entry, the
  rule ADR 0015 set for M15 (ADR 0016).

### Docs

- Theming chapter: Your surfaces, Corners, the fourth brandable-skin habit, token rows; README
  snippet; ADR 0016; PARITY.md; the plan's M17.


## [1.1.0] — 2026-09-27

**Parity: vue-dockable-desktop 1.1.1, react-dockable-desktop 6.3.1, plus react-dockable-desktop
7.2.0's skin branding.** Put your company's colour and font on any built-in skin with a few CSS
variables — no skin of your own needed. See
[Brand your app](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/manual/10-theming.md#brand-your-app).

### Added

- **`--ndd-brand-accent`**: set on `:root`, it replaces the accent of every built-in skin in dark
  and light — tab indicators, active sidebar tabs and toolbar buttons, hover and active tints,
  glows, the focused window's glow, the taskbar, the drop and snap highlights, the
  primary button. Unset, each skin keeps its own accent.
- **`--ndd-brand-on-accent`**: the text colour on a solid accent fill (the confirm dialog's
  primary button, the highlighted dock target), for light brand colours such as yellow — in both
  schemes. Defaults as before: `#090b11`, and `#ffffff` on the primary button in light mode.
- **Per-skin fonts** through `--ndd-skin-font-family`: `vscode` uses VS Code's workbench font,
  `macos` San Francisco, `chrome` Google's UI fonts, `slate` Fluent's Segoe UI stack, `nord` a
  humanist sans (Avenir Next) and `tokyo` a monospace (JetBrains Mono); `obsidian` keeps the
  library stack. All are system font stacks — the library still loads no fonts — and your own
  `--ndd-font-family` replaces them all, portalled chrome included.
- **`--ndd-font-family` is declared on `:root`**, as `var(--ndd-skin-font-family, 'Outfit',
  'Inter', system-ui, -apple-system, sans-serif)`, and every chrome rule reads it without a
  fallback of its own. Before, it was declared nowhere and five rules each carried their own
  default stack (the context menu fell back to `-apple-system`, a window title to `'Outfit',
  sans-serif`).
- Manual: **Brand your app** — the brand variables, a per-scheme brand colour, loading your own
  font, following a UI framework's theme (Angular Material 3, Bootstrap, Tailwind, MUI,
  shadcn/ui), where to put a logo (a custom `headerAction` entry on `<ndd-sidebar>`), and how to
  keep a custom skin brandable.

### Changed

- **Browser minimum**: CSS `color-mix()` — Chrome / Edge 111, Safari 16.2, Firefox 113 (all
  2023). In an older browser the tinted hover and active highlights lose their colour; layout and
  behaviour are unaffected.
- **The default skin's font** is VS Code's workbench stack (`-apple-system, BlinkMacSystemFont,
  'Segoe WPC', 'Segoe UI', …`) instead of `'Outfit', 'Inter', …`, which is now the fallback for
  skins that set no font (`obsidian`, and custom skins). If you loaded Outfit for the library,
  set `--ndd-font-family` to it. In `tokyo`, `nord`, `macos`, `chrome` and `slate` the font changes
  too — and panel content inherits it, so in `tokyo` your panels turn monospace unless they set a
  font of their own.
- **Every tint of the accent is derived from it** (`color-mix()` of `--ndd-accent-color`) instead
  of a hand-copied `rgba()`. With the built-in skins and no brand set, the look is unchanged
  except for the fixes below.
- `vscode` light mode has an accent of its own, `#0066cc` — the blue its light-mode tokens
  already used. The primary button, the taskbar's peek handle and the other accent uses, which
  were cyan on a light background, are that blue now. A custom skin that sets no accent gets it
  in light mode too.
- **Set the accent with `--ndd-brand-accent`, not `--ndd-accent-color`.** Every skin and the light
  scheme declare `--ndd-accent-color` with a selector that also matches the workspace element, so
  a `:root` override of it is replaced inside the workspace — now in `vscode` light mode as well,
  where 1.0.0 had no light accent to replace it with.

### Fixed

- **Overriding `--ndd-accent-color` on `:root` had no effect in 6 of the 7 skins**: each skin
  redeclared it on the workspace element. `--ndd-brand-accent`, which every skin reads first, is
  the supported way to rebrand.
- **Changing the accent left the old colour behind**: 142 hover, active and glow colours were
  copies of a skin's accent written as fixed `rgba()` values. They follow the accent now.
- **Skins showed colours that weren't theirs**: the default cyan (and `#0066cc` in light mode)
  left in other skins — the taskbar hover glow, the dock preview and corner-snap highlights, the
  floating-widget drop zones, the light-mode focused-tab indicator and taskbar text, the
  `--ndd-sidebar-card-*` and `--ndd-sidebar-btn-front-*` tokens — now show each skin's own
  accent. `slate` and `tokyo` drew their active states in a blue that wasn't their accent, and
  `obsidian`'s panel toolbar in a violet; they use their accent now. `obsidian`'s dark-mode white
  glows no longer show in light mode, where its accent is black.

### Tests

- **M16 browser gate** (`scripts/gates/browser/m16.mjs`, real Chrome, both schedulers): with no
  brand set, the computed colours of every library element, its pseudo-elements, 8 hover states
  and every token (inside the workspace, in the toolbar outside it, and on `<body>`), in all
  7 skins × dark/light with the chrome opened, match a 1.0.0 baseline — except exactly the fixes
  above; with a brand set, no trace of any original accent remains; a light brand with a dark
  on-accent colour is readable on the primary button in dark and light; each skin's font reaches every piece of
  chrome, and a brand font set on `:root` wins in every skin, portalled chrome included. Its
  `--control` run (a skin that redeclares its accent and its font) is rejected.
- `stylesheet.spec.ts`, ported from rdd 7.2.0's branding contract: every `--ndd-accent-color`
  reads `--ndd-brand-accent` first, nothing in the library declares a `--ndd-brand-*` variable,
  no accent colour is written as a literal outside its one declaration, only `:root` declares
  `--ndd-font-family`, and text on accent fills reads `--ndd-brand-on-accent`.
- M16 rules (`scripts/gates/m16.mjs`): the release files, ADR 0014, the manual's skin-font table
  against the stylesheet, the browser minimum in the READMEs and chapter 1, and PARITY.md.
- The playground takes `?cs=light`, `?ba=` / `?bon=` (brand variables before bootstrap) and
  `?anim=0`, and exposes `NddConfirm` to the gates.
- **The release gate (M15, which CI runs) no longer pins version 1.0.0**: the package version
  must equal `VERSION` and have its own CHANGELOG entry, so it passes on 1.1.0 and every later
  release (ADR 0015).

### Docs

- Theming chapter: **Brand your app**, **Skin fonts**, brandable custom skins (the demo's `mono`
  skin now reads `--ndd-brand-accent` too), and the token reference (branding and font tables;
  tints listed as "the accent at N%").
- The browser minimum in the README and chapter 1; a Branding item in the README's features;
  the rdd 7.2.0 names in the migration chapter; ADR 0014; ADR 0015 (the release gate follows
  the current version); PARITY.md.

## [1.0.0] — 2026-09-24

**Parity: vue-dockable-desktop 1.1.1, react-dockable-desktop 6.3.1.** The first release: a native
Angular 22 implementation of the family's window manager, with the same capabilities and the
same saved-layout format.

### Added

- **The workspace.** `provideDockableDesktop(config)` or `createWorkspace(config)` +
  `provideDockableDesktop(ws)`; `inject(Workspace)` / `injectWorkspace()`. State is signals
  (`state()`, `panels()`, `floating()`, `minimized()`, `activePanelId()`, `dir()`, `isRtl()`),
  deep-frozen in development. Every action of the family (`openPanel`, `floatPanel`,
  `dockPanelToGroup`, `dockPanelToWorkspaceEdge`, `minimizePanel`, `saveLayout`, …) with the same
  names and signatures. A workspace created at module scope works before bootstrap. Lazy panels
  through `loadComponent`, the router's shape. A typed event bus whose subscriptions made in an
  injection context are disposed with it.
- **`<ndd-desktop>`**: the split/tab/edge docking grid, floating windows with eight-direction
  resize, maximise and corner anchors, the taskbar (always, compact, auto-hide) with live
  previews, touch support (long-press drag), structural RTL, seven skins.
- **Zero unmount**: a panel component is created once, into a library-owned host element, and
  moved between the grid, a window, the taskbar preview and a hidden store — never re-created.
  Scroll offsets and focus are restored explicitly.
- **`injectPanel()` → `PanelRef`**: `title`, `isActive`, `isMinimized`, `isFloating`,
  `containerType`, `size` and `dirty` as signals; `setTitle`, `setIcon`, `setDirty`, `close`,
  `minimize`; `onBeforeClose` and `onSaveState`, disposed with the component; and
  **`trackDirty()`**, which follows a Signal Forms form (or any signal). Panel options are
  `input()`s, set through `setInput`.
- **Chrome**: `<ndd-sidebar>` and `<ndd-secondary-sidebar>` (one template), `<ndd-toolbar>`, with
  their state as `model()`s bound through `[( )]`; typed `nddSidebarTab` and `nddSidebarHeader`
  templates; `injectSidebar()`, `injectSidebarTab()`, `injectToolbar()`.
- **Overlays**: `<ndd-modals>` with `injectModals().open()` returning an `NddModalRef<R>`
  (`afterClosed()`, and `injectModalRef()` inside), `<ndd-side-panels>`, `<ndd-confirm>` and the
  built-in unsaved-changes question; `<ndd-toasts>` with a plain `toast` function callable from
  anywhere and the injectable `NddToaster`; `<ndd-context-menu>` with the standard tab, window
  and taskbar menus, `injectPanelContextMenu()`, `[nddContextMenu]`, and a typed custom template.
- **Inside a panel**: `<ndd-panel-overlay>`, `<ndd-panel-toolbar>` and its controls,
  `<ndd-toolbar-search>`, `<ndd-floating-widget>` (`[(open)]`, `[(placement)]`, corner docking and
  stretch placements) and `injectFloatingWidgets()` for widgets opened from data.
- **Contributions**: `injectPanelContribution()`, `injectActiveContribution()`,
  `injectMergedToolbarItems()` and `injectMergedSidebarTabs()` — a panel contributes to the
  application's toolbar and sidebar only while it is the active, visible one.
- **i18n**: one `formatMessage(descriptor)` function for every string; a formatter that reads a
  signal relabels the chrome live. `setDirection('rtl')` mirrors the workspace.
- **Theming**: 125 documented `--ndd-*` tokens, light and dark through the application's
  `data-color-scheme`, `injectColorScheme()`, and the `ndd-fill-viewport` utility.
- **Server-side rendering and hydration**, zoneless-first with zone.js supported.
- **Development diagnostics** — a missing stylesheet, a zero-height desktop, misuse outside a
  panel, layout repair — guarded inline by `ngDevMode`, so a production bundle carries none of
  them.
- **The demo** (`projects/demo`): 16 panel kinds with Monaco, Leaflet and a `unified` markdown
  pipeline without framework wrappers, six locales, eight skins, RTL.
- **The manual** (`docs/manual/`, 13 chapters), including migration from rdd and vdd and a token
  reference.

### Compatibility

- The saved layout is byte-compatible with react-dockable-desktop and vue-dockable-desktop:
  rdd 6.2.0's fixtures and both libraries' saves load and re-save identically in all directions.
- Every vdd test suite is ported (839 tests against vdd's 765), with vdd's test names.

### Differences from vue-dockable-desktop 1.1.1

All sixteen of vdd's fixes to rdd (D1–D16) are carried. ndd also fixes seventeen things vdd
does differently (N1–N17), most of them back-portable. Among them:

- a split divider dragged under RTL follows the pointer (N15);
- a `ToastAdapter` receives `show` as well as `update` and `dismiss` (N16);
- a custom context-menu template's own buttons work with a real pointer (N17);
- the tab close button is not a nested control; Delete closes a focused tab (N4);
- server rendering works (N12); `ndd-fill-viewport` works on the desktop itself (N11).

The full list, each pinned by a test or a gate, is [docs/PARITY.md §4](https://github.com/felipecarrillo100/angular-dockable-desktop/blob/main/docs/PARITY.md).

### Dependencies

- Peer: `@angular/core` and `@angular/common` `^22.0.0`. **No runtime dependencies** beyond `tslib`,
  which ng-packagr declares for every Angular library (the bundle itself imports only
  `@angular/core` and `@angular/common`), and no dependency on `@angular/cdk` or `@angular/aria`.

[Unreleased]: https://github.com/felipecarrillo100/angular-dockable-desktop/compare/v1.3.1...HEAD
[1.3.1]: https://github.com/felipecarrillo100/angular-dockable-desktop/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/felipecarrillo100/angular-dockable-desktop/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/felipecarrillo100/angular-dockable-desktop/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/felipecarrillo100/angular-dockable-desktop/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/felipecarrillo100/angular-dockable-desktop/releases/tag/v1.0.0
