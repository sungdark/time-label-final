import { StaticDecode, Type as T } from "@sinclair/typebox";

/**
 * This should contain the properties of the bot config
 * that are required for the plugin to function.
 *
 * The kernel will extract those and pass them to the plugin,
 * which are built into the context object from setup().
 */
export const pluginSettingsSchema = T.Object(
  {
    /**
     * Whether to enable automatic time labeling.
     * @default true
     */
    enabled: T.Optional(T.Boolean({ default: true })),
    
    /**
     * The divisor to use when estimating time.
     * The AI provides an initial estimate, which is then divided by this number.
     * Higher values = more conservative estimates.
     * @default 15
     */
    timeOffset: T.Optional(T.Number({ default: 15 })),
    
    /**
     * Optional list of Time: labels to use (if not provided, uses defaults).
     * Labels should be in format "Time: <value>"
     */
    timeLabels: T.Optional(T.Array(T.String())),
  },
  { default: {} }
);

export type PluginSettings = StaticDecode<typeof pluginSettingsSchema>;
