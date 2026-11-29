/**
 * The window a context menu opens in when it is shown from a position, with no DOM event (1.13.0,
 * rdd 7.13.0's `PopOutMenuDocument.test.tsx` by way of vdd 1.15.0's `popOutMenuDocument.test.ts`,
 * MD1–MD3 and MD5 as XMD1–XMD3 and XMD5; MD4 is rdd's adapter, which ndd doesn't have): a canvas
 * library (a map, a chart) hands its menu hook a position only. The pop-out is an `<iframe>`'s
 * window, handed back by a stubbed `window.open`.
 *
 * XMD1: `injectContextMenu()` in a panel: the panel's window, read when the menu is shown, so a
 *       function kept since the panel was created follows it out and back; a managed widget's
 *       content the same, with its own window; outside a panel, the window the user is in
 * XMD2: `workspace.showContextMenu()` (no panel): the window the user is in, else the page
 * XMD3: `document`: wins over the event and over the panel; ignored once its window has closed
 * XMD5: without pop-outs nothing changes: the page
 */
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { createWorkspace } from '../../src/lib/workspace/workspace';
import type { Workspace } from '../../src/lib/workspace/workspace';
import { provideDockableDesktop } from '../../src/lib/workspace/provide';
import { NddDesktop } from '../../src/lib/desktop/desktop';
import { NddContextMenu } from '../../src/lib/context-menu/context-menu';
import { injectContextMenu } from '../../src/lib/context-menu/inject-context-menu';
import { NddPanelOverlay, injectFloatingWidgets } from '../../src/lib/panel-overlay/panel-overlay';
import type { ShowContextMenuOptions } from '../../src/lib/core/context-menu';

type AnyWindow = Window & typeof globalThis;
type Show = (options: ShowContextMenuOptions) => void;
const frames: HTMLIFrameElement[] = [];

interface Popup {
  win: AnyWindow;
  doc: Document;
  /** Whether the user is in this window, as the browser reports it. */
  focused(on: boolean): void;
}

function popup(): Popup {
  const frame = document.createElement('iframe');
  document.body.appendChild(frame);
  frames.push(frame);
  const win = frame.contentWindow as AnyWindow;
  const doc = frame.contentDocument!;
  let closed = false;
  let focused = false;
  // jsdom tears an iframe's document down on close(); a real pop-out's document stays readable.
  Object.defineProperty(win, 'closed', { get: () => closed, configurable: true });
  Object.defineProperty(win, 'close', {
    value: () => {
      closed = true;
    },
    configurable: true,
  });
  Object.defineProperty(win, 'focus', { value: () => {}, configurable: true });
  Object.defineProperty(doc, 'hasFocus', { value: () => focused, configurable: true });
  return {
    win,
    doc,
    focused(on) {
      focused = on;
    },
  };
}

/** `show` as each kind of content got it when it was created: what a map keeps in its menu hook. */
const kept: { panel: Show | null; widget: Show | null; outside: Show | null } = { panel: null, widget: null, outside: null };
let widgets: ReturnType<typeof injectFloatingWidgets> | null = null;

@Component({ selector: 'ndd-test-md-keep-panel', template: '' })
class KeepPanel {
  constructor() {
    kept.panel = injectContextMenu();
  }
}
@Component({ selector: 'ndd-test-md-keep-widget', template: '' })
class KeepWidget {
  constructor() {
    kept.widget = injectContextMenu();
  }
}
@Component({ selector: 'ndd-test-md-keep-outside', template: '' })
class KeepOutside {
  constructor() {
    kept.outside = injectContextMenu();
  }
}
@Component({ selector: 'ndd-test-md-grab', template: '' })
class Grab {
  constructor() {
    widgets = injectFloatingWidgets();
  }
}
@Component({
  selector: 'ndd-test-md-panel',
  imports: [NddPanelOverlay, KeepPanel, Grab],
  template: `<ndd-panel-overlay><ndd-test-md-keep-panel /><ndd-test-md-grab /></ndd-panel-overlay>`,
})
class Panel {}

@Component({
  selector: 'ndd-test-md-shell',
  imports: [NddDesktop, NddContextMenu, KeepOutside],
  template: `<ndd-test-md-keep-outside /><ndd-desktop /><ndd-context-menu />`,
})
class Shell {}

let fixture: ComponentFixture<unknown> | null = null;

const settle = async () => {
  await fixture?.whenStable();
  await fixture?.whenStable();
};

async function setup(popOut = true): Promise<Workspace> {
  const ws = createWorkspace({
    popOut,
    panels: { c: { component: Panel, defaultOptions: { canPopOut: popOut } } },
  }) as unknown as Workspace;
  TestBed.configureTestingModule({ providers: [provideDockableDesktop(ws)] });
  const f = TestBed.createComponent(Shell) as ComponentFixture<unknown>;
  document.body.appendChild(f.nativeElement as HTMLElement);
  fixture = f;
  await f.whenStable();
  ws.openPanel('a', 'c');
  await settle();
  return ws;
}

const popOutA = async (ws: Workspace): Promise<Popup> => {
  const p = popup();
  vi.spyOn(window, 'open').mockImplementation(() => p.win);
  expect(ws.popOutPanel('a')).toEqual({ ok: true });
  await settle();
  return p;
};
const items = [{ label: 'One', action: () => {} }];
const at = { x: 5, y: 5, items };
const eventIn = (doc: Document) => ({ target: doc.body, clientX: 5, clientY: 5 }) as unknown as MouseEvent;
const menuIn = (doc: Document) => doc.querySelector('.ndd-context-menu');
/** Shows a menu, says where it is ('page', 'popout' or 'none'), and closes it for the next one. */
const shownIn = async (ws: Workspace, p: Popup | null, open: () => void): Promise<string> => {
  open();
  await settle();
  const where = menuIn(document) ? 'page' : p && menuIn(p.doc) ? 'popout' : 'none';
  ws.closeContextMenu();
  await settle();
  return where;
};

afterEach(() => {
  fixture?.destroy();
  fixture = null;
  frames.splice(0).forEach(f => f.remove());
  widgets = null;
  kept.panel = null;
  kept.widget = null;
  kept.outside = null;
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe("XMD1: injectContextMenu() from a position opens in the panel's window", () => {
  it('in the page while the panel is there', async () => {
    const ws = await setup();
    expect(await shownIn(ws, null, () => kept.panel!(at))).toBe('page');
  });

  it('in the pop-out while the panel is out, and in the page again once it is back: the function kept since it was created', async () => {
    const ws = await setup();
    const show = kept.panel!;
    const p = await popOutA(ws);
    // Whatever window the user is in: the panel's own decides.
    p.focused(false);
    expect(await shownIn(ws, p, () => show(at))).toBe('popout');

    ws.returnPanel('a');
    await settle();
    expect(await shownIn(ws, p, () => show(at))).toBe('page');
  });

  it("a managed widget's content: its own window when it is out, its owner panel's otherwise", async () => {
    const ws = await setup();
    widgets!.open('w', { title: 'W', component: KeepWidget, canPopOut: true, width: 200, height: 100 });
    await settle();
    const show = kept.widget!;
    expect(await shownIn(ws, null, () => show(at))).toBe('page');

    // The widget alone goes out: its menu follows it, its owner panel's stays in the page.
    const w = popup();
    vi.spyOn(window, 'open').mockImplementation(() => w.win);
    expect(widgets!.popOut('w')).toEqual({ ok: true });
    await settle();
    expect(await shownIn(ws, w, () => show(at))).toBe('popout');
    expect(await shownIn(ws, w, () => kept.panel!(at))).toBe('page');
    const panels = ws.state().panels;
    ws.returnPanel(Object.keys(panels).find(id => panels[id]!.owner)!);
    await settle();
    expect(await shownIn(ws, w, () => show(at))).toBe('page');
  });

  it('outside a panel there is no panel window: the window the user is in', async () => {
    const ws = await setup();
    const p = await popOutA(ws);
    expect(await shownIn(ws, p, () => kept.outside!(at))).toBe('page');
    p.focused(true);
    expect(await shownIn(ws, p, () => kept.outside!(at))).toBe('popout');
  });
});

describe('XMD2: workspace.showContextMenu() from a position opens in the window the user is in', () => {
  it('the pop-out while it has focus, the page otherwise', async () => {
    const ws = await setup();
    const p = await popOutA(ws);
    p.focused(true);
    expect(await shownIn(ws, p, () => ws.showContextMenu(at))).toBe('popout');
    p.focused(false);
    expect(await shownIn(ws, p, () => ws.showContextMenu(at))).toBe('page');
  });
});

describe('XMD3: the document option', () => {
  it("wins over the event's target and over the panel's window", async () => {
    const ws = await setup();
    const p = await popOutA(ws);
    expect(await shownIn(ws, p, () => ws.showContextMenu({ event: eventIn(document), document: p.doc, items }))).toBe('popout');
    expect(await shownIn(ws, p, () => kept.panel!({ ...at, document }))).toBe('page');
  });

  it('is ignored once its window has closed: the page', async () => {
    const ws = await setup();
    const p = await popOutA(ws);
    ws.returnPanel('a');
    await settle();
    expect(await shownIn(ws, p, () => ws.showContextMenu({ ...at, document: p.doc }))).toBe('page');
  });
});

describe('XMD5: without pop-outs', () => {
  it('a menu from a position opens in the page, from a panel and from the workspace', async () => {
    const ws = await setup(false);
    expect(await shownIn(ws, null, () => kept.panel!(at))).toBe('page');
    expect(await shownIn(ws, null, () => ws.showContextMenu(at))).toBe('page');
  });
});
