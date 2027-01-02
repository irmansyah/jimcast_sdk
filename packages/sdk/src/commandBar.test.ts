import { it, expect } from "vitest";
import { withCommandBar } from "./commandBar.js";

it("expands into runnable commands and shows their output", async () => {
  const commands = [
    { id: "status", run: () => "ok" },
    { id: "select", args: ["path"], run: () => null },
  ];
  const draw = (): any => withCommandBar("p", { type: "divider" }, commands, {} as any);

  expect(draw().sections).toHaveLength(2);
  await draw().sections[1].content.datas[0].action.run();
  expect(draw().sections[2].content.datas.map((d: any) => d.attribute.label1)).toEqual(["status"]);
  await draw().sections[2].content.datas[0].action.run();
  expect(draw().sections[3].content.datas[0].attribute.label1).toBe("ok");
});

it("puts the command bar in the sub panel", () => {
  const out = withCommandBar("sub-closed", { type: "text", data: { id: "t" } },
    [{ id: "status", run: async () => null }] as never, {} as never);
  const flags = out.type === "group" ? out.sections.map((s) => !!s.sub) : [];
  expect(flags).toEqual([false, true]);
});

it("has no buttons for commands with parameters", () => {
  const content = { type: "divider" } as const;
  const out = withCommandBar("params", content,
    [{ id: "up", args: ["[path]"], run: () => null }], {} as any);
  expect(out).toBe(content);
});

it("describes each button with the command title", async () => {
  const draw = (): any => withCommandBar("hints", { type: "divider" },
    [{ id: "zip", title: "Zip marked items", run: () => null }], {} as any);
  await draw().sections[1].content.datas[0].action.run();
  expect(draw().sections[2].content.datas[0].hint).toBe("Zip marked items");
});
