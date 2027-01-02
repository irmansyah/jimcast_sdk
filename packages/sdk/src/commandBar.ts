// [sdk] packages/sdk/src/commandBar.ts
// A collapsible row of CLI command buttons under a panel's own content.
import type { WidgetContent, WidgetItem } from "./widget.js";
import type { WidgetCliCommand, WidgetCliContext } from "./widgetCli.js";

const opened = new Set<string>();
const outputs = new Map<string, string>();
const SKIP = new Set(["terminal", "panel", "website", "mirror_browser"]);

/** A button can't take input, so only commands without parameters get one. */
const runnable = (c: WidgetCliCommand) => !c.args?.length;

export function withCommandBar(
  widgetId: string,
  content:  WidgetContent<boolean>,
  commands: readonly WidgetCliCommand[],
  ctx:      WidgetCliContext,
): WidgetContent<boolean> {
  const usable = commands.filter(runnable);
  if (!usable.length || SKIP.has(content.type) || "expandable" in content) return content;

  const isOpen = opened.has(widgetId);
  const toggle: WidgetItem<boolean> = {
    id: `jc-cmd:${widgetId}:toggle`,
    attribute: { label1: `${isOpen ? "▾" : "▸"} Commands` },
    action: {
      then: "refresh",
      run: async () => {
        if (isOpen) { opened.delete(widgetId); outputs.delete(widgetId); }
        else opened.add(widgetId);
      },
    },
  };
  const buttons: WidgetItem<boolean>[] = usable.map((c) => ({
    id: `jc-cmd:${widgetId}:${c.id}`,
    attribute: { label1: c.id },
    hint: c.title ?? c.description ?? c.id,
    action: {
      then: "refresh",
      run: async () => {
        try {
          const value = await c.run(ctx);
          const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
          outputs.set(widgetId, value == null ? `${c.id}: done` : text);
        } catch (e) {
          outputs.set(widgetId, `${c.id} failed: ${e instanceof Error ? e.message : String(e)}`);
        }
      },
    },
  }));
  const lines: WidgetItem<boolean>[] = (outputs.get(widgetId) ?? "")
    .split("\n")
    .filter(Boolean)
    .slice(0, 30)
    .map((line, i) => ({ id: `jc-cmd:${widgetId}:out:${i}`, attribute: { label1: line } }));

  return {
    type: "group",
    direction: "column",
    gap: 6,
    sections: [
      { id: "jc-content", content },
      { id: "jc-toggle", sub: true, content: { type: "list", datas: [toggle] } },
      ...(isOpen
        ? [{ id: "jc-buttons", sub: true, maxHeight: 240, scrollable: true, content: { type: "grid-3" as const, datas: buttons } }]
        : []),
      ...(isOpen && lines.length
        ? [{ id: "jc-output", sub: true, maxHeight: 100, scrollable: true, navigable: false, content: { type: "list" as const, datas: lines } }]
        : []),
    ],
  };
}
