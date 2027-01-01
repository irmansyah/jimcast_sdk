// [sdk] packages/sdk/src/command.ts
import type { ExecutionContext } from "./context.js";
import type { AnyWidget } from "./widget.js";
import type { SearchResultItem, Document } from "@jimcast/protocol";
import { pluginId } from "./identity.js";

export interface IslandRow {
  readonly title: string;
  readonly busy?: boolean;
  /** Stable id. Rows with one are announced when they start and finish. */
  readonly id?: string;
  /** Name used in those messages. Default: title. */
  readonly name?: string;
  /** 0 to 100. Shows a bar instead of the spinner. */
  readonly progress?: number;
  /** One short symbol shown in the island. */
  readonly icon?: string;
}

export interface PluginDefinition {
  readonly description?: string;
  readonly widgets?: ReadonlyArray<AnyWidget>;
  /** New name for `widgets`; wins when both are given. */
  readonly panels?: ReadonlyArray<AnyWidget>;
  readonly search?: (query: string, ctx: ExecutionContext) => Promise<SearchResultItem[]>;
  readonly corpus?: (ctx: ExecutionContext) => Promise<Document[]>;
  /** Rows for the island. Needs "island" in package.json jimcast.capabilities. */
  readonly island?: (ctx: ExecutionContext) => Promise<IslandRow[]>;
}

export interface Plugin extends PluginDefinition {
  /** The plugin id: package.json "name", read from JIMCAST_PLUGIN_NAME. */
  readonly name: string;
  readonly _type: "plugin";
}

export function definePlugin(definition: PluginDefinition = {}): Plugin {
  const widgets = definition.panels ?? definition.widgets;
  return { ...definition, ...(widgets ? { widgets } : {}), name: pluginId(), _type: "plugin" };
}
