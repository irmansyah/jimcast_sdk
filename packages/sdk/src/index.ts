// [sdk] packages/sdk/src/index.ts

// Command definition and plugin manifest
export {
  definePlugin,
} from "./command.js";
export type {
  Plugin,
  PluginDefinition,
  IslandRow,
} from "./command.js";
export {
  scoreFields,
  attributeFields,
  documentFields,
  FIELD_WEIGHT,
} from "@jimcast/protocol";
export type {
  SearchField,
  AttributeLike,
  SearchResultItem,
  SearchResultAction,
  Document,
  DocumentAction,
} from "@jimcast/protocol";
// UI primitives
export type {
  Action,
  CommandItem,
  Preview,
} from "./ui.js";
// Execution context
export type {
  HostContext,
  EnvContext,
  ExecutionContext,
  ToastOptions,
  CoreCommandOptions,
} from "./context.js";
// Process execution
export {
  execFailed,
  execSucceeded,
} from "./process.js";
export type {
  ExecOptions,
  ExecResult,
  ExecStreamOptions,
} from "./process.js";
// Storage
export type {
  ListKeysOptions,
  PluginStorage,
} from "./storage.js";
// Widget
export {
  createWidget,
  createTmuxTerminalWidget,
  createTmuxTerminalWidgets,
  buildTmuxSessionAttachScript,
} from "./widget.js";
export type {
  Widget,
  AnyWidget,
  // content
  WidgetContent,
  WidgetItem,
  WidgetControl,
  WidgetAttribute,
  WidgetItemStyle,
  WidgetColor,
  WidgetFormField,
  WidgetGroupSection,
  WebsiteTarget,
  ImageTarget,
  MirrorBrowserTarget,
  BrowserKind,
  TerminalLaunchSpec,
  // panel content
  WidgetPanelChild,
  WidgetPanelChildWidget,
  WidgetPanelChildExternalComponent,
  WidgetPanelChildExternalCustom,
  WidgetPanelChildWebview,
  // actions
  WidgetAction,
  WidgetActionFn,
  WidgetActionWithFn,
  AnyWidgetAction,
  ThenClause,
  // descriptor
  WidgetDescriptor,
  WidgetDescriptorBase,
  WidgetDescriptorExpandable,
  WidgetSectionOptions,
  WidgetMode,
  WidgetSlotName,
  // expandable
  WidgetExpandableChild,
  WidgetExpandableChildWidget,
  WidgetExpandableChildCustom,
  // tmux
  TerminalPanelConfig,
  WidgetExpandableTerminalsConfig,
} from "./widget.js";
// Themes
export { resolveTheme, defaultTheme } from "./themes/index.js";
export type { ThemeName } from "./themes/index.js";
export type { 
  ThemeColors,
  ThemeTypography,
  ThemeSpacing,
  ThemeContext,
} from "./themes/theme.js";
// Widget CLI + keys
export type {
  WidgetCliSpec, WidgetCliCommand, WidgetCliContext, WidgetDispatchOptions,
} from "./widgetCli.js";
export type {
  WidgetKeySpec, WidgetKeyAction, WidgetKeyContext,
} from "./widgetKeys.js";
export { parseKey, keyLabel, resolveBindings } from "@jimcast/protocol";
export type { ParsedKey, KeyBindingsConfig } from "@jimcast/protocol";
export type { WidgetNavSpec, WidgetNavHandler } from "./widgetNav.js";
export {
  pluginId, qualifyWidgetId,
  pluginDataDir, pluginDataFile,
  pluginConfigDirName, pluginConfigDir, pluginConfigFile,
} from "./identity.js";

// Panel names. The Widget names above keep working.
export {
  createWidget as createPanel,
  createTmuxTerminalWidget as createTmuxTerminalPanel,
  createTmuxTerminalWidgets as createTmuxTerminalPanels,
} from "./widget.js";
export type {
  Widget as Panel,
  AnyWidget as AnyPanel,
  WidgetContent as PanelContent,
  WidgetItem as PanelItem,
  WidgetControl as PanelControl,
  WidgetAttribute as PanelAttribute,
  WidgetItemStyle as PanelItemStyle,
  WidgetColor as PanelColor,
  WidgetFormField as PanelFormField,
  WidgetGroupSection as PanelGroupSection,
  WidgetPanelChild as PanelContentChild,
  WidgetPanelChildWidget as PanelContentChildPanel,
  WidgetPanelChildExternalComponent as PanelContentChildExternalComponent,
  WidgetPanelChildExternalCustom as PanelContentChildExternalCustom,
  WidgetPanelChildWebview as PanelContentChildWebview,
  WidgetAction as PanelAction,
  WidgetActionFn as PanelActionFn,
  WidgetActionWithFn as PanelActionWithFn,
  AnyWidgetAction as AnyPanelAction,
  WidgetDescriptor as PanelDescriptor,
  WidgetDescriptorBase as PanelDescriptorBase,
  WidgetDescriptorExpandable as PanelDescriptorExpandable,
  WidgetSectionOptions as PanelSectionOptions,
  WidgetMode as PanelMode,
  WidgetSlotName as PanelSlotName,
  WidgetExpandableChild as ExpandablePanelChild,
  WidgetExpandableChildWidget as ExpandablePanelChildPanel,
  WidgetExpandableChildCustom as ExpandablePanelChildCustom,
  WidgetExpandableTerminalsConfig as ExpandablePanelTerminalsConfig,
} from "./widget.js";
export type {
  WidgetCliSpec as PanelCliSpec,
  WidgetCliCommand as PanelCliCommand,
  WidgetCliContext as PanelCliContext,
  WidgetDispatchOptions as PanelDispatchOptions,
} from "./widgetCli.js";
export type {
  WidgetKeySpec as PanelKeySpec,
  WidgetKeyAction as PanelKeyAction,
  WidgetKeyContext as PanelKeyContext,
} from "./widgetKeys.js";
export type {
  WidgetNavSpec as PanelNavSpec,
  WidgetNavHandler as PanelNavHandler,
} from "./widgetNav.js";
export { qualifyWidgetId as qualifyPanelId } from "./identity.js";
