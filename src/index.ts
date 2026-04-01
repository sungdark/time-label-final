import { setTimeLabel } from "./handlers/time-label";
import { Context } from "./types";
import { isCommentEvent, isIssueEvent } from "./types/typeguards";

/**
 * The main plugin function. Split for easier testing.
 */
export async function runPlugin(context: Context) {
  const { logger, eventName, config } = context;

  // Handle issue events for time labeling
  if (isIssueEvent(context)) {
    // Skip if disabled in config
    if (config.enabled === false) {
      logger.info("Time labeling is disabled");
      return;
    }
    return await setTimeLabel(context);
  }

  // Log for comment events (not yet handled)
  if (isCommentEvent(context)) {
    logger.info(`Comment event: ${eventName} - not handled by time-label plugin`);
    return;
  }

  logger.error(`Unsupported event: ${eventName}`);
}
