# @jimcast/sdk

The primary SDK for building plugins for
[Jimcast](https://github.com/irmansyah/jimcast-releases). Define a plugin in
a few lines of TypeScript: register widgets, key bindings, navigation and island
rows, and talk to the host through a single `ExecutionContext`. No webview,
React or bundler setup needed. See the [API reference](docs/api-reference.md).

Already have a web app you want inside Jimcast? Use
[`@jimcast/react-sdk`](../react-sdk) instead; it wraps existing JS/TS
projects as webview plugins. For anything new, start here.

## Quick start

```bash
jimcast plugin new my-plugin
cd my-plugin
jimcast plugin install . --dev   # build, install a -dev copy, reload the app
```

`jimcast plugin install .` installs the real copy and adds its alias to
`config.json`. Place the alias in a section of `profiles.json`.

## Core concepts

- **Widgets**: create one with `createWidget(definition)`. A widget's
  `render` returns `WidgetContent` that the host draws natively.
- **Terminal widgets**: `createTmuxTerminalWidget(id, config)` and
  `createTmuxTerminalWidgets(idPrefix, config)` host a tmux-backed terminal
  panel.
- **Specs**: widgets can declare CLI, key and nav specs. Problems (such as
  duplicate ids) are logged to stderr when the plugin starts.
- **Execution context**: every `run`, `render` and handler receives an
  `ExecutionContext` for calling the host and the shell.
- **Process helpers**: `execSucceeded(result)` and `execFailed(result)` check
  an `ExecResult` from the shell.
- **Identity and storage**: `pluginId()`, `qualifyWidgetId(local?)`,
  `pluginDataDir()` and `pluginDataFile(name)` resolve your plugin's id and
  its folder under `~/.jimcast/plugin-data/<plugin-id>/`.
  `pluginConfigDir()` and `pluginConfigFile(name)` point into the config
  folder declared by `"jimcast": { "config": "config" }` in `package.json`.
  The installer seeds it from the plugin's own `config/` without overwriting
  user edits.

## Related packages

| Package | Purpose |
|---|---|
| `@jimcast/sdk` | **This package**: build new plugins (recommended) |
| [`@jimcast/react-sdk`](../react-sdk) | Embed an existing JS/TS web project as a webview plugin |
| `@jimcast/protocol` | Shared wire types and runtime-free helpers used by both |

## License

MIT — © 2026 Irmansyah
