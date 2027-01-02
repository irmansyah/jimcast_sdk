# `@jimcast/sdk` API reference

The TypeScript types in `packages/sdk/src` are the source of truth.

## Plugin

The plugin id is `name` in `package.json`.

```ts
import { createWidget, definePlugin } from "@jimcast/sdk";
import { bootstrapPlugin } from "@jimcast/sdk/runtime";

const widget = createWidget({ render: () => ({ type: "divider" }) });
export const plugin = definePlugin({ description: "Does useful things", widgets: [widget] });
export default plugin;
bootstrapPlugin(plugin); // Node only
```

`definePlugin` takes `description`, `widgets` (or `panels`, which wins), `search(query, ctx)` (the first 5
results are kept), `corpus(ctx)` and `island(ctx)`.

Capabilities in `jimcast.capabilities`: `shell` (for `exec`), `widget-cli`, `widget-keys`, `island`.

## Widgets

`createWidget` takes `id` (local, no dots; omit for the main widget), `section` (`title`, `titleShow`,
`navigationActive`, `querySearchActive`, `padding`), `showIn`, `repeat` (`enable`, `seconds`), `action`,
`expandable`, `cli`, `keys`, `nav`, and either `render(ctx, params?)` or `renderQuery(ctx, query)`.

Content types: `rows`, `columns`, `list`, `badges`, `grid-*`, `progress`, `text`, `form`, `group`, `panel`,
`website`, `image`, `terminal`, `mirror_browser`, `error`, `divider`.

An item's `action` / `clickAction` is a static command object, a function, or `{ run, then, insertQuery }`.
Item ids must be unique within a widget, or within a section of a `group`.
An item with `initialFocus: true` is where the cursor starts.

`createTmuxTerminalWidget(id, config)` and `createTmuxTerminalWidgets(idPrefix, config)` make tmux-backed
terminal widgets. `createPanel` and the `Panel*` types are aliases of the widget names.

## CLI, keys and navigation

- `cli: { id?, owns, commands }`, run with `jimcast panel command <plugin id | alias> <command> [args]`.
  The context adds `args`, `cwd`, `dispatch(item, opts)` and `showBar()`.
- `keys: { id?, owns, actions }`, each action with `id`, `default` and `run`. Keys work while the widget is
  the open expandable. The context adds `focusedItemId` and `dispatch`.
- `nav: { id?, owns, stickyFocus?, tree?, left?, right? }`. `left` / `right` need `tree`, and must not call
  `dispatch`.

`owns` is the item id prefix. Spec ids default to the full widget id.

## `ExecutionContext`

| Member | Notes |
|---|---|
| `env` | `jimcastVersion`, `platform`, `pluginVersion`; empty in nav and island handlers |
| `host` | `theme`, `providers`; default theme in nav and island handlers |
| `storage` | `get`, `set`, `delete`, `has`, `keys({ prefix })`, `clear`; string values |
| `exec(command, options?)` | returns `{ stdout, stderr, exitCode, timedOut }` |
| `execStreamed(command, options)` | `onLine` / `onStderrLine` are called after the command ends, not live |
| `showToast(title, { style, message })` | `style`: `default`, `success`, `failure` |
| `appendOutput(line)` | does not return a promise |
| `copyToClipboard(text)`, `openUrl(url)` | |
| `runCoreCommand(argv, { cwd })` | must be allowed by `jimcast.core_commands` |
| `getConfig(section)` | reads a host config section |
| `openFile(path)` | absolute path; opened as the host's `open_with` says |
| `keyLabels(specId)` | action id to key label; `{}` if the spec is unknown |

A request to core, including `exec`, fails after 30 s even with a larger `timeoutMs`. `dispatch` and
`runCoreCommand` have a longer limit, but an `exec` inside a dispatched action still has 30 s. Run long work
in the background.

## Island

`island(ctx)` returns `IslandRow[]`: `title`, and optionally `id`, `name`, `busy`, `progress` (0 to 100) and
`icon` (core currently ignores it). A row with an `id` and no `progress` gets "started" and "finished"
messages. Core polls every 5 s, or every 1 s while any row has `progress`.

## Helpers

- `pluginId()`, `qualifyWidgetId(local?)`
- `pluginDataDir()`, `pluginDataFile(name)`: under `<home>/plugin-data/<plugin id>/`, where `<home>` is
  `JIMCAST_HOME` or `~/.jimcast`
- `pluginConfigDirName()`, `pluginConfigDir()`, `pluginConfigFile(name)`
- `execSucceeded(result)`, `execFailed(result)`
- `scoreFields`, `attributeFields`, `documentFields`, `FIELD_WEIGHT`
- `parseKey`, `keyLabel`, `resolveBindings`, `resolveTheme`, `defaultTheme`

## Sub panel, command buttons and footer

- **Sub panel:** a card below the panel. It shows command and action output that is multi-line or longer than 80 characters, and errors that have text. `hide` collapses it and `clear` removes it. Output is kept in memory only.
- **`sub: true`** on a `group` section draws that section in the sub panel card. Its items stay reachable with the cursor.
- **`footer: true`** on a section with `datas` draws it in the system footer while the panel is focused, on its own row above the key hints.
- **Command buttons:** panels with CLI commands get a collapsible `Commands` list. Only commands with no `args`, required or optional, get a button.
- **`hint`** on an item is shown below a `grid-2` or `grid-3` while the mouse or cursor is on it. Command buttons use the command `title`, else `description`, else `id`.
