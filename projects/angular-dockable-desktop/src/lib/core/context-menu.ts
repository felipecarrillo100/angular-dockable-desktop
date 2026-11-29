/**
 * Context-menu item shapes.
 *
 * Names and fields are identical to rdd's and vdd's, so menu definitions port across
 * unchanged — a menu is data, and this is the part of the API where another framework's
 * arrays can be reused verbatim. Only `icon` differs, as {@link NddIcon}.
 */
import type { NddIcon } from './icon';
import type { Label } from './types';
import { focusedDocument, isRegistered } from './document-registry';
import { docOf, isNode } from './dom-context';

/** The optional checkbox column on a simple item. */
export interface ContextMenuCheckbox {
  /** Whether the checkbox column renders at all. @default true */
  active?: boolean;
  /** Whether the item is interactive. Prefer the item's own `disabled`. @default true */
  enabled?: boolean;
  /** Current checked state. */
  value: boolean;
}

/** A normal menu item. */
export interface ContextMenuSimpleItem {
  label: Label;
  icon?: NddIcon;
  /** Tooltip. */
  title?: Label;
  checkbox?: ContextMenuCheckbox;
  action?: () => void;
  /** Test hook, rendered as `data-cy-action`. */
  cyAction?: string;
  disabled?: boolean;
}

/** A divider. */
export interface ContextMenuSeparator {
  separator: true;
}

/** An item that opens a submenu. One level deep, as in rdd. */
export interface ContextMenuSubMenu {
  label: Label;
  title?: Label;
  items?: ContextMenuItem[];
}

export type ContextMenuItem = ContextMenuSimpleItem | ContextMenuSeparator | ContextMenuSubMenu;

/** What to show, and where. */
export interface ShowContextMenuOptions {
  /** Position from an event. Takes precedence over `x`/`y`. */
  event?: MouseEvent | PointerEvent | TouchEvent;
  x?: number;
  y?: number;
  items: ContextMenuItem[];
  /**
   * The document the menu opens in (1.13.0): a pop-out window's, or the page's. Seldom needed.
   * Left out, it is the `event`'s target's; with no event, the window of the panel that called
   * `injectContextMenu()`, else the window the user is in. Ignored when its window has closed.
   */
  document?: Document;
  /**
   * Where focus goes when the menu opens. `'menu'` (the default) focuses the menu itself, with no
   * item highlighted: ArrowDown then reaches the first item and ArrowUp the last. `'first-item'`
   * focuses the first enabled item, for a menu opened from the keyboard. When this is left out, a
   * keyboard `contextmenu` event (the ContextMenu key or Shift+F10, which report no pointer
   * position) opens on the first item and everything else, including a call with no event, on
   * the menu: the same view every time, whatever the user did before.
   */
  initialFocus?: 'menu' | 'first-item';
}

/**
 * The document a menu opens in (1.13.0): the caller's `document` while its window is open, else
 * the event's target's, else the one the user is in (a pop-out with focus), else the page's.
 */
export function menuDocument({ event, document: given }: Pick<ShowContextMenuOptions, 'event' | 'document'>): Document {
  if (given && isRegistered(given)) return given;
  if (isNode(event?.target)) return docOf(event.target);
  return focusedDocument() ?? docOf(null);
}

/** A menu request as the workspace holds it. */
export interface ContextMenuRequest {
  x: number;
  y: number;
  items: ContextMenuItem[];
  initialFocus: 'menu' | 'first-item';
  /**
   * The body the menu renders into (1.12.0): the body of the document the menu opens in (see
   * {@link menuDocument}), chosen per open, so a menu opened in a pop-out window shows there.
   * `null` or left out: the main one.
   */
  container?: HTMLElement | null;
}

/** The menu's initial focus, from what the caller passed (see `ShowContextMenuOptions.initialFocus`). */
export function menuInitialFocus(options: ShowContextMenuOptions): 'menu' | 'first-item' {
  if (options.initialFocus) return options.initialFocus;
  const event = options.event;
  if (!event || 'touches' in event) return 'menu';
  const mouse = event as MouseEvent;
  return mouse.clientX === 0 && mouse.clientY === 0 ? 'first-item' : 'menu';
}

export const isSeparator = (item: ContextMenuItem): item is ContextMenuSeparator =>
  'separator' in item;

export const isSubMenu = (item: ContextMenuItem): item is ContextMenuSubMenu =>
  !isSeparator(item) && 'items' in item;

/**
 * @internal A stand-in event for a menu opened from the keyboard on `button` (1.12.0): placed at
 * the button's lower corner, with the button as its `target`, so the menu shows below it, in the
 * button's document (a pop-out window's).
 */
export function menuEventBelow(button: HTMLElement): MouseEvent {
  const r = button.getBoundingClientRect();
  const at = new MouseEvent('click', { clientX: r.left, clientY: r.bottom });
  Object.defineProperty(at, 'target', { value: button });
  return at;
}

/** Where a menu should open, from whatever the caller supplied. */
export function menuPosition(options: ShowContextMenuOptions): { x: number; y: number } {
  const event = options.event;
  if (!event) return { x: options.x ?? 0, y: options.y ?? 0 };
  if ('touches' in event && event.touches.length > 0) {
    const touch = event.touches[0]!;
    return { x: touch.clientX, y: touch.clientY };
  }
  const mouse = event as MouseEvent;
  return { x: mouse.clientX, y: mouse.clientY };
}

/** Keep a menu inside the viewport. Pure: the caller measures, this decides. */
export function clampToViewport(
  position: { x: number; y: number },
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  padding = 8,
): { x: number; y: number } {
  let { x, y } = position;
  if (x + size.width > viewport.width - padding)
    x = Math.max(padding, viewport.width - size.width - padding);
  if (y + size.height > viewport.height - padding)
    y = Math.max(padding, viewport.height - size.height - padding);
  return { x: Math.max(padding, x), y: Math.max(padding, y) };
}
