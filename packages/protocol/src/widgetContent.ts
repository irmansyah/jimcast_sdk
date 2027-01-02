// [protocol] packages/protocol/src/widgetContent.ts
//
// THE single definition of everything a widget can render. Core and the SDK
// both import from here; neither keeps its own copy.
//
// The only things that differ between the two sides are type PARAMETERS:
//   A  action type   SDK: static | fn | { run, then }     core: static | fn
//   P  panel child   SDK: JSON-safe subset                core: full WidgetExpandableChild
//   X  expandable    SDK: widget | custom                 core: all six kinds
// Adding a content type, a control, a form field or an attribute = edit THIS file only.

// ── Colors / slots / modes ──────────────────────────────────────────────────

export type WidgetColor =
  | 'default' | 'green' | 'red' | 'yellow' | 'blue' | 'purple' | 'aqua' | 'orange'
  | (string & {})

export type WidgetSlotName = 'above-input' | 'below-input' | 'inside-scroll'

export type WidgetMode =
  | 'default' | 'apps' | 'ai' | 'shell' | 'search' | 'none'
  | (string & {})

// ── Item ────────────────────────────────────────────────────────────────────

export interface WidgetAttribute {
  label1:      string
  label2?:     string
  label3?:     string
  label4?:     string
  labelRight?: string
  color1?:     WidgetColor
  color2?:     WidgetColor
  color3?:     WidgetColor
  color4?:     WidgetColor
  colorRight?: WidgetColor
  textSize1?:     number | string
  textSize2?:     number | string
  textSize3?:     number | string
  textSize4?:     number | string
  textSizeRight?: number | string
  image?:      string
}

/** Container-level styling for a WidgetItem or a WidgetGroupSection. */
export interface WidgetItemStyle {
  background?:   WidgetColor
  borderColor?:  WidgetColor
  borderWidth?:  number | string
  borderRadius?: number | string
  padding?:      number | string
}

// `then: 'expand'` is only legal when E is true (descriptor declared `expandable`).
export type ThenClause<E extends boolean = false> =
  | 'refresh'
  | 'dismiss'
  | 'refresh|dismiss'
  | (E extends true ? 'expand' : never)

/** Static (shell) action. */
export interface WidgetAction<E extends boolean = false> {
  cmd?:              string
  params?:           Record<string, string>
  ignore_exit_code?: boolean
  timeout_secs?:     number
  then?:             ThenClause<E>
  insertQuery?:      string
}

export type WidgetActionFn = (values?: Record<string, string>) => Promise<void>

/** What a plugin function action looks like once it crossed the wire (core side). */
export interface WireFnAction<E extends boolean = false> {
  _fnId:        string
  then?:        ThenClause<E>
  insertQuery?: string
}

/** Interactive control drawn on an item next to its labels. Enter/click still run `action`. */
export type WidgetControl =
  | { kind: 'toggle'; checked: boolean; disabled?: boolean }

export interface WidgetItem<E extends boolean = false, A = WidgetAction<E>> {
  id:           string
  attribute?:   WidgetAttribute
  params?:      Record<string, string>
  action?:      A
  clickAction?: A
  style?:       WidgetItemStyle
  pinned?:      boolean
  control?:     WidgetControl
  /** The cursor lands on this row when it enters the list (default: first row). */
  initialFocus?: boolean
  /** Shown below a grid while the mouse or cursor is on the item. */
  hint?:        string
}

export interface WidgetFormField {
  id:           string
  kind:         'text' | 'textarea' | 'select' | 'toggle'   // toggle values: 'true' | 'false'
  label?:       string
  description?: string
  placeholder?: string
  options?:     { label: string; value: string }[]
  default?:     string
}

// ── Leaf payloads ───────────────────────────────────────────────────────────

export interface TerminalLaunchSpec { cmd: string; args?: string[] }

/** Unknown strings pass through to core untouched. */
export type BrowserKind = 'chrome' | 'brave' | 'firefox' | 'zen' | (string & {})

export interface MirrorBrowserTarget { browserKind: BrowserKind; url: string }
export interface WebsiteTarget { url: string; zoom?: number; height?: number }
export interface ImageTarget   { src: string; alt?: string; height?: number; fit?: 'contain' | 'cover' }

// ── Panel children that can cross JSON ──────────────────────────────────────
// `widgetId` goes to core, which needs FULL widget ids.

export interface WidgetPanelChildWidget            { id: string; kind: 'widget';             widgetId: string; params?: Record<string, string> }
export interface WidgetPanelChildExternalComponent { id: string; kind: 'external-component'; widgetId: string }
export interface WidgetPanelChildExternalCustom    { id: string; kind: 'external-custom';    widgetId: string }
export interface WidgetPanelChildWebview           { id: string; kind: 'webview'; plugin: string; entry: string }

export type WidgetPanelChild =
  | WidgetPanelChildWidget
  | WidgetPanelChildExternalComponent
  | WidgetPanelChildExternalCustom
  | WidgetPanelChildWebview

/** Minimal shape of an expandable child on the wire (default for X). */
export interface WidgetExpandableChildRef { readonly id: string; readonly kind: string }

// ── Content ─────────────────────────────────────────────────────────────────

export interface WidgetGroupSection<
  E extends boolean = false,
  A = WidgetAction<E>,
  P = WidgetPanelChild,
  X = WidgetExpandableChildRef,
> {
  id:          string
  content:     WidgetContent<E, A, P, X>
  style?:      WidgetItemStyle
  flex?:       number
  navigable?:  boolean
  height?:     number
  maxHeight?:  number
  scrollable?: boolean
  /** Drawn as one line in the app's footer while the panel is focused. */
  footer?:     boolean
  /** Drawn in the sub panel card below the panel. */
  sub?:        boolean
}

export type WidgetDatasVariant<E extends boolean, A, P, X> =
  | { readonly type: 'rows';     readonly datas: readonly WidgetItem<E, A>[] }
  | { readonly type: 'columns';  readonly datas: readonly WidgetItem<E, A>[] }
  | { readonly type: 'list';     readonly datas: readonly WidgetItem<E, A>[] }
  | { readonly type: 'badges';   readonly datas: readonly WidgetItem<E, A>[] }
  | { readonly type: 'grid-2';   readonly datas: readonly WidgetItem<E, A>[] }
  | { readonly type: 'grid-3';   readonly datas: readonly WidgetItem<E, A>[] }
  | { readonly type: 'progress'; readonly datas: readonly WidgetItem<E, A>[] }
  | { readonly type: 'tiles'
      readonly datas:    readonly WidgetItem<E, A>[]
      readonly columns?: number    // default 8
      readonly gap?:     number    // px, default 2
      readonly labels?:  boolean   // draw label1 inside each tile, default false
      readonly caption?: boolean   // show the cursor item's label1 under the grid, default true
    }
  | { readonly type: 'group'
      readonly sections:   readonly WidgetGroupSection<E, A, P, X>[]
      readonly direction?: 'column' | 'row'
      readonly gap?:       number
    }

/** Everything a widget can render. */
export type WidgetContent<
  E extends boolean = false,
  A = WidgetAction<E>,
  P = WidgetPanelChild,
  X = WidgetExpandableChildRef,
> =
  | { readonly type: 'panel';          readonly child: P; readonly label?: string }
  | { readonly type: 'website';        readonly data: WebsiteTarget }
  | { readonly type: 'image';          readonly data: ImageTarget }
  | { readonly type: 'terminal';       readonly data: TerminalLaunchSpec }
  | { readonly type: 'mirror_browser'; readonly data: MirrorBrowserTarget }
  | { readonly type: 'text';           readonly data: WidgetItem<E, A> }
  | { readonly type: 'error';          readonly message: string }
  | { readonly type: 'divider';        readonly data?: string }
  | { readonly type: 'form'
      readonly fields:       readonly WidgetFormField[]
      readonly submitLabel?: string
      readonly action:       A
    }
  | (E extends true
      ? WidgetDatasVariant<E, A, P, X> & { readonly expandable: readonly X[] }
      : WidgetDatasVariant<E, A, P, X>)
