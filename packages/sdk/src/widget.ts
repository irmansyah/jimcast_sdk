// [sdk] packages/sdk/src/widget.ts

/**
 * Widget API — plugins that render persistent UI blocks in the command bar.
 * (header comment unchanged: widget ids, relationship to core panels)
 *
 * The CONTENT types (items, attributes, controls, forms, every content
 * variant) are defined ONCE in @jimcast/protocol (widgetContent.ts) and are
 * shared with core. This file only adds what cannot cross JSON: function
 * actions, expandable children with render functions, and the widget factory.
 */

import type * as P from "@jimcast/protocol";

import type { WidgetCliSpec } from "./widgetCli.js";
import type { WidgetKeySpec } from "./widgetKeys.js";
import type { ExecutionContext } from "./context.js";
import type { WidgetNavSpec } from "./widgetNav.js";
import { qualifyWidgetId } from "./identity.js";
import type { WidgetAction, WidgetMode } from "@jimcast/protocol";

// ── Shared with core: re-exported unchanged ──────────────────────────────────

export type {
  WidgetColor,
  WidgetSlotName,
  WidgetMode,
  WidgetAttribute,
  WidgetItemStyle,
  ThenClause,
  WidgetAction,
  WidgetActionFn,
  WidgetControl,
  WidgetFormField,
  TerminalLaunchSpec,
  BrowserKind,
  MirrorBrowserTarget,
  WebsiteTarget,
  ImageTarget,
  WidgetPanelChildWidget,
  WidgetPanelChildExternalComponent,
  WidgetPanelChildExternalCustom,
  WidgetPanelChildWebview,
  WidgetPanelChild,
} from "@jimcast/protocol";

// ── SDK-only: function actions ───────────────────────────────────────────────

/**
 * A function action that also says what core should do afterwards.
 * Bare function actions cannot ask for a refresh; this can.
 * On the wire: `{ _fnId, then, insertQuery }` (protocol's WireFnAction).
 */
export interface WidgetActionWithFn<E extends boolean = false> {
  run:          P.WidgetActionFn;
  then?:        P.ThenClause<E>;
  insertQuery?: string;
}

export type AnyWidgetAction<E extends boolean = false> =
  | P.WidgetAction<E> | P.WidgetActionFn | WidgetActionWithFn<E>;

// ── SDK-only: expandable children (they hold render functions) ───────────────

export interface WidgetExpandableChildWidget {
  id:       string
  kind:     'widget'
  /** Another widget of this plugin: local id ("rows") or full id. */
  widgetId: string
  params?:  Record<string, string>
  keyBindings?: Record<string, unknown>
}

export interface WidgetExpandableChildCustom {
  id:     string     // matches an item.id in this descriptor's content
  kind:   'custom'
  render: () => WidgetContent | Promise<WidgetContent>
}

// Intentionally a subset of core's WidgetExpandableChild: core resolves a
// plugin's child by calling back into the plugin (`resolveExpandableChild`),
// which returns CONTENT. To show a webview or another widget, have the child
// return `{ type: 'panel', child: ... }`.
export type WidgetExpandableChild = WidgetExpandableChildWidget | WidgetExpandableChildCustom;

// ── Content: protocol's definition, specialised for plugins ──────────────────

export type WidgetItem<E extends boolean = false> =
  P.WidgetItem<E, AnyWidgetAction<E>>;

export type WidgetGroupSection<E extends boolean = false> =
  P.WidgetGroupSection<E, AnyWidgetAction<E>, P.WidgetPanelChild, WidgetExpandableChild>;

/** Everything a plugin widget can render. */
export type WidgetContent<E extends boolean = false> =
  P.WidgetContent<E, AnyWidgetAction<E>, P.WidgetPanelChild, WidgetExpandableChild>;

// ---------------------------------------------------------------------------
// Widget definition
// ---------------------------------------------------------------------------

export interface WidgetExpandableChildWidget {
  id:       string
  kind:     'widget'
  /** Another widget of this plugin: local id ("rows") or full id. */
  widgetId: string
  params?:  Record<string, string>
  keyBindings?: Record<string, unknown>
}

export interface WidgetExpandableChildCustom {
  id:     string     // matches an item.id in this descriptor's content
  kind:   'custom'
  render: () => WidgetContent | Promise<WidgetContent>
}

// Just a boolean flag (core's internal descriptors carry a static `childs`
// list; plugins can't, the RPC boundary means core can't reach their closures).
export type WidgetDescriptorExpandable = boolean

type ExpandEnabled<Exp extends WidgetDescriptorExpandable | undefined> =
  Exp extends true ? true : false

interface WidgetDescriptorRepeat {
  enable?:  boolean
  seconds?: number
}

/**
 * Per-widget options for the section it renders into. Mirrors core's
 * `Section`. Sent over the wire in snake_case by rpc.ts's serializeSection.
 */
export interface WidgetSectionOptions {
  /** Section title. Default: derived by core from the widget id's last segment ("todo-list" -> "Todo List"). */
  title?: string
  /** Show the title above the content. Default: true. */
  titleShow?: boolean
  /** Whether the widget is a stop on Tab/arrow cursor navigation. Default: true. */
  navigationActive?: boolean
  /** Whether the widget is filtered by the search query. Default: true. */
  querySearchActive?: boolean
  /** Inner padding of the section, in px. Default: 0. */
  padding?: number
}

export interface WidgetDescriptorBase<Exp extends WidgetDescriptorExpandable | undefined = undefined> {
  /**
   * Local id, no dots. Omit for the plugin's main widget (full id = plugin id).
   * Extra widgets: "rows" -> "<plugin id>.rows". `createWidget` returns the full id.
   */
  readonly id?:         string;
  readonly showIn?:     WidgetMode[];
  readonly action?:     WidgetAction<ExpandEnabled<Exp>>;
  readonly repeat?:     WidgetDescriptorRepeat;
  readonly section?:    WidgetSectionOptions;
  readonly expandable?: Exp;
  readonly cli?:  WidgetCliSpec;
  readonly keys?: WidgetKeySpec;
  readonly nav?: WidgetNavSpec;
}

/**
 * `params` is only set when the widget is reached as a `kind: 'widget'`
 * expandable child that declared `params`. Otherwise it is undefined.
 */
type WidgetRenderFn<E extends boolean> =
  (ctx: ExecutionContext, params?: Record<string, string>) => WidgetContent<E> | Promise<WidgetContent<E>>

type WidgetRenderQueryFn<E extends boolean> =
  (ctx: ExecutionContext, q: string) => WidgetContent<E> | Promise<WidgetContent<E> | null> | null

type WidgetDescriptorRenderVariant<E extends boolean> =
  | { render: WidgetRenderFn<E>;  renderQuery?: never }
  | { render?: never;             renderQuery: WidgetRenderQueryFn<E> }

export type WidgetDescriptor<Exp extends WidgetDescriptorExpandable | undefined = undefined> =
  WidgetDescriptorBase<Exp> & WidgetDescriptorRenderVariant<ExpandEnabled<Exp>>

/** A created widget. `id` is always the FULL id (plugin id or `<plugin id>.<local>`). */
export type Widget<Exp extends WidgetDescriptorExpandable | undefined = undefined> =
  WidgetDescriptor<Exp> & { readonly _type: "widget"; readonly id: string };

export type AnyWidget = Widget<WidgetDescriptorExpandable | undefined>;

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

/**
 * Creates a widget — a persistent UI block rendered in the command bar.
 * The id is qualified with the plugin id (package.json `name`), see the
 * header comment.
 *
 * @example
 * ```typescript
 * // main widget: full id = plugin id
 * const main = createWidget({
 *   async render(ctx) {
 *     return { type: "text", data: { id: "now", attribute: { label1: new Date().toLocaleTimeString() } } };
 *   },
 * });
 *
 * // extra widget: full id = "<plugin id>.clock"
 * const clock = createWidget({ id: "clock", render: () => ({ type: "divider" }) });
 * ```
 */
export function createWidget<Exp extends WidgetDescriptorExpandable | undefined = undefined>(
  definition: WidgetDescriptor<Exp>
): Widget<Exp> {
  return { ...definition, id: qualifyWidgetId(definition.id), _type: "widget" } as Widget<Exp>;
}

// ---------------------------------------------------------------------------
// Tmux terminal helper
// ---------------------------------------------------------------------------
//
// Core's `kind: 'terminal'` PANEL (see [core] domain/widget/panelConfig.ts)
// runs `cmd` inside a persistent tmux session named after the panel. Plugins
// can't reuse core's helper, but the attach half is plain shell. This section
// reproduces it: one tmux session per tool, created if missing, then attached.
// Wire them up as `kind: 'widget'` expandable children of your own widget.

/**
 * Config for one tmux-backed terminal. Same fields as core's TerminalPanel
 * (minus `id`/`display`), plus the SDK-only `session`.
 */
export interface TerminalPanelConfig {
  label:    string
  kind:     'terminal'
  cmd:      string
  cwd?:     string
  /**
   * tmux session to run in. Defaults to the widget's full id.
   * '.' and ':' become '-'.
   */
  session?: string
}

export type WidgetExpandableTerminalsConfig = Record<string, TerminalPanelConfig>

// Same fallback cwd core uses, for when the inherited cwd no longer exists.
const TMUX_FALLBACK_CWD = '$HOME'

/** tmux reads '.' and ':' in a target as separators, so they can't be in a session name. */
function sanitizeSessionName(name: string): string {
  return name.replace(/[.:]/g, '-')
}

/**
 * Builds the shell script that attaches to (creating first if needed) the
 * tmux session `session`. Plugin-side twin of core's buildTmuxSessionAttachScript.
 */
export function buildTmuxSessionAttachScript(session: string, config: TerminalPanelConfig): string {
  const s       = sanitizeSessionName(session)
  const cwd     = config.cwd?.replace(/^~(?=\/|$)/, '$HOME')
  const cwdFlag = cwd ? `-c "${cwd}"` : ''
  return [
    `cd "${TMUX_FALLBACK_CWD}" 2>/dev/null || cd /`,
    `tmux has-session -t '${s}' 2>/dev/null || tmux new-session -d -s '${s}' ${cwdFlag} 'set -g status off; ${config.cmd}'`,
    `exec tmux attach-session -t '${s}' -d`,
  ].join(' && ')
}

/**
 * Creates a widget that launches (or attaches to) a tmux-backed terminal for
 * one TerminalPanelConfig. `id` is a local id (dotless). Reference it as the
 * target of a `kind: 'widget'` WidgetExpandableChild.
 *
 * @example
 * ```typescript
 * const logs: TerminalPanelConfig = { label: "Logs", kind: "terminal", cmd: "tail -f app.log" }
 * const logsTerminal = createTmuxTerminalWidget("logs-terminal", logs)
 *
 * const myWidget = createWidget({
 *   expandable: true,
 *   render() {
 *     return {
 *       type: "rows",
 *       datas: [{ id: "logs", attribute: { label1: logs.label }, action: { then: "expand" } }],
 *       expandable: [{ id: "logs", kind: "widget", widgetId: "logs-terminal" }],
 *     }
 *   },
 * })
 *
 * export const widgets = [myWidget, logsTerminal]
 * ```
 */
export function createTmuxTerminalWidget(
  id:     string,
  config: TerminalPanelConfig,
): Widget {
  return createWidget({
    id,
    render(_ctx): WidgetContent {
      const session = config.session ?? qualifyWidgetId(id)
      return {
        type: 'terminal',
        data: {
          cmd:  'sh',
          args: ['-c', buildTmuxSessionAttachScript(session, config)],
        },
      }
    },
  })
}

/**
 * Builds one createTmuxTerminalWidget per entry of a
 * WidgetExpandableTerminalsConfig. Returned widgets are keyed by the local id
 * `${idPrefix}-${configKey}` (dotless) — use that id as `widgetId` in the
 * matching expandable child. Entries without `session` use the widget's full
 * id as session.
 */
export function createTmuxTerminalWidgets(
  idPrefix: string,
  config:   WidgetExpandableTerminalsConfig,
): Record<string, Widget> {
  const out: Record<string, Widget> = {}
  for (const [key, entry] of Object.entries(config)) {
    if (entry.kind !== 'terminal') continue
    const local = `${idPrefix}-${key}`
    out[local] = createTmuxTerminalWidget(local, entry)
  }
  return out
}
