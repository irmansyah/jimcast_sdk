// [sdk] packages/sdk/src/context.ts

/**
 * Context objects passed to command `execute()` functions.
 *
 * The execution context is the primary interface between a plugin and
 * the Jimcast runtime. Everything a plugin can do — inspect the project,
 * run shell commands, show UI feedback, read/write storage — goes through here.
 *
 * Plugins never touch the filesystem directly or call the OS. They ask
 * the context, which routes through the sandboxed JSON-RPC bridge.
 */

import type { PluginStorage }                        from "./storage.js";
import type { ExecOptions, ExecResult, ExecStreamOptions } from "./process.js";
import type { ThemeContext } from "./themes/theme.js";

// ---------------------------------------------------------------------------
// ThemeContext
// ---------------------------------------------------------------------------

// export interface ThemeContext {
//   /** Current color mode. */
//   readonly mode: "light" | "dark";
//   readonly colors:     ThemeColors;
//   readonly typography: ThemeTypography;
//   readonly spacing:    ThemeSpacing;
// }

// ---------------------------------------------------------------------------
// HostContext
// ---------------------------------------------------------------------------

/**
 * Everything the Jimcast host exposes about itself to plugins.
 *
 * @example
 * ```typescript
 * const { primary } = context.host.theme.colors;
 * const issue = context.host.providers.linearIssueTracker?.currentIssue;
 * ```
 */
export interface HostContext {
  /**
   * The host application's current visual theme.
   * Safe to read even when no project is open.
   */
  readonly theme: ThemeContext;

  /**
   * Escape hatch for host-registered providers.
   *
   * Providers are declared in `jimcast.config.ts` and type-augmented
   * via module declaration merging, so downstream plugins stay fully typed.
   *
   * @example
   * ```typescript
   * declare module "@jimcast/sdk" {
   *   interface HostContext {
   *     providers: {
   *       linearIssueTracker?: { currentIssue: string };
   *     };
   *   }
   * }
   * ```
   */
  readonly providers: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// EnvContext
// ---------------------------------------------------------------------------

/**
 * Ambient environment information — things about Jimcast itself, not the project.
 */
export interface EnvContext {
  /**
   * The version of Jimcast core running this plugin.
   * Follows semver — e.g. `"1.3.0"`.
   */
  readonly jimcastVersion: string;

  /** The user's platform. */
  readonly platform: "macos" | "linux" | "windows";

  /**
   * The plugin's own version, as declared in its `package.json`.
   */
  readonly pluginVersion: string;
}

// ---------------------------------------------------------------------------
// UI feedback
// ---------------------------------------------------------------------------

/**
 * Options for {@link ExecutionContext.showToast}.
 */
export interface ToastOptions {
  /**
   * Visual style of the toast.
   * - `"default"` — neutral, informational
   * - `"success"` — green, for completed actions
   * - `"failure"` — red, for errors
   * @default "default"
   */
  readonly style?: "default" | "success" | "failure";

  /**
   * Secondary text shown below the main message. Keep this brief.
   */
  readonly message?: string;

  /**
   * How long the toast stays visible, in milliseconds.
   * @default 3000
   */
  readonly duration?: number;
}


export interface CoreCommandOptions {
  /** Working directory for commands that take paths (`panel command ...`). */
  readonly cwd?: string;
}

// ---------------------------------------------------------------------------
// ExecutionContext
// ---------------------------------------------------------------------------

/**
 * The full execution context passed to every command's `execute()` and
 * widget's `render()` function.
 *
 * This is the complete API surface available to a plugin at runtime.
 * The TypeScript types here ARE the documentation — if it's not on this
 * interface, your plugin cannot do it.
 */
export interface ExecutionContext {
  /** Information about the Jimcast runtime environment. */
  readonly env: EnvContext;

  /** Generic host data: theme and any registered providers. */
  readonly host: HostContext;

  /** Persistent key-value storage, scoped to this plugin. */
  readonly storage: PluginStorage;

  // -------------------------------------------------------------------------
  // Shell execution
  // -------------------------------------------------------------------------

  /**
   * Runs a shell command and returns the result when it completes.
   *
   * @param command - The shell command string, e.g. `"git status --short"`.
   * @param options - Optional execution options (timeout, env overrides, etc.).
   * @returns The command's stdout, stderr, and exit code.
   *
   * @example
   * ```typescript
   * const { stdout, exitCode } = await context.exec("git branch --show-current");
   * if (exitCode === 0) {
   *   const branch = stdout.trim();
   * }
   * ```
   */
  exec(command: string, options?: ExecOptions): Promise<ExecResult>;

  /**
   * Runs a shell command and streams its output line by line.
   *
   * Use this for long-running commands (builds, test runners, etc.) where
   * you want to show progress as it happens rather than waiting for completion.
   *
   * @param command - The shell command string.
   * @param options - Stream callbacks and optional execution options.
   *
   * @example
   * ```typescript
   * await context.execStreamed("npm run build", {
   *   onLine(line) {
   *     context.appendOutput(line);
   *   },
   * });
   * ```
   */
  execStreamed(command: string, options: ExecStreamOptions): Promise<ExecResult>;

  // -------------------------------------------------------------------------
  // Host configuration
  // -------------------------------------------------------------------------

  /**
   * Reads one section of the host's configuration (e.g. `"key_bindings"`).
   *
   * @param section - The config section name.
   * @returns The section's contents (an empty object when missing).
   *
   * @example
   * ```typescript
   * const keys = await context.getConfig<Record<string, unknown>>("key_bindings");
   * ```
   */
  getConfig<T = unknown>(section: string): Promise<T>;

  /**
   * Returns the first configured key label for each key action of a widget
   * key spec, keyed by action id. Unbound actions map to `""`. Resolves to
   * `{}` when the spec id is unknown.
   *
   * Use it to show key hints in a widget's UI that follow the user's
   * `key_bindings` remapping.
   *
   * @param specId - The key spec id (the `id` passed to `createWidget({ keys })`).
   *
   * @example
   * ```typescript
   * const labels = await context.keyLabels("files");
   * const copyHint = labels.copy;   // e.g. "y"
   * ```
   */
  keyLabels(specId: string): Promise<Record<string, string>>;

  // -------------------------------------------------------------------------
  // UI feedback
  // -------------------------------------------------------------------------

  /**
   * Shows a brief notification in the Jimcast UI.
   *
   * @param title - The main toast message.
   * @param options - Optional style, secondary message, and duration.
   *
   * @example
   * ```typescript
   * await context.showToast("Branch created", { style: "success" });
   * ```
   */
  showToast(title: string, options?: ToastOptions): Promise<void>;

  /**
   * Appends a line to the command's output panel.
   *
   * The output panel is an expandable area below the command bar that shows
   * live output from running processes. It auto-scrolls to the bottom.
   *
   * This is a fire-and-forget operation — it does not return a promise.
   *
   * @param line - A single line of text (newlines are stripped).
   */
  appendOutput(line: string): void;

  /**
   * Copies text to the system clipboard.
   *
   * @param text - The string to place on the clipboard.
   */
  copyToClipboard(text: string): Promise<void>;

  /**
   * Opens a URL in the user's default browser.
   *
   * The URL must use the `https:` or `http:` scheme.
   * File paths and custom schemes are not permitted.
   *
   * @param url - The URL to open.
   */
  openUrl(url: string): Promise<void>;

  /** Opens a file or folder (absolute path) as `open_with` in config.json says. */
  openFile(path: string): Promise<void>;

  /**
   * Runs a Jimcast core command, the same grammar as the `jimcast` CLI,
   * passed as argv (no quoting or `~` expansion needed).
   *
   * Paths must be absolute. The command must be listed under
   * `jimcast.core_commands` in package.json (e.g. `["view"]`, `["panel.*"]`),
   * or the call rejects.
   *
   * @example
   * ```typescript
   * await context.runCoreCommand(["view", "/Users/me/Pictures/a.png"]);
   * ```
   */
  runCoreCommand(argv: readonly string[], options?: CoreCommandOptions): Promise<unknown>;
}
