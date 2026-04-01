import { Context as PluginContext } from "@ubiquity-os/plugin-sdk";
import { Env } from "./env";
import { PluginSettings } from "./plugin-input";

/**
 * Supported events for the time-label plugin.
 * - issues.opened: When a new issue is created
 * - issues.edited: When an issue is edited (including specification changes)
 */
export type SupportedEvents = 
  | "issue_comment.created"
  | "pull_request_review_comment.created"
  | "issues.opened"
  | "issues.edited";

export type Context<T extends SupportedEvents = SupportedEvents> = PluginContext<PluginSettings, Env, null, T>;
