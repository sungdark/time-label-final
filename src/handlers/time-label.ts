import { Context } from "../types";
import { callLlm } from "@ubiquity-os/plugin-sdk";
import { isIssueEvent } from "../types/typeguards";
import type { ChatCompletion } from "openai/resources/chat/completions";

const TIME_LABELS = [
  "Time: <15 Minutes",
  "Time: <1 Hour",
  "Time: <2 Hours",
  "Time: <4 Hours",
  "Time: 2 Hours",
  "Time: 1 Day",
  "Time: <1 Day",
  "Time: 2 Days",
  "Time: <1 Week",
  "Time: 1 Week",
];

interface IssuePayload {
  number: number;
  body?: string;
  title?: string;
  labels?: string[];
}

interface RepositoryPayload {
  owner: { login: string };
  name: string;
}

interface IssueEventPayload {
  issue: IssuePayload;
  repository: RepositoryPayload;
}

export async function setTimeLabel(context: Context) {
  const { logger, octokit, payload, config } = context;

  if (!isIssueEvent(context)) {
    logger.error(`Unsupported event: ${context.eventName}`);
    return;
  }

  const issuePayload = payload as unknown as IssueEventPayload;
  const issue = issuePayload.issue;
  const repository = issuePayload.repository;
  const owner = repository.owner.login;
  const repo = repository.name;

  // Check if issue already has a Time label
  const existingTimeLabel = issue.labels?.find((l: string) => typeof l === "string" && l.startsWith("Time:"));
  if (existingTimeLabel) {
    logger.info(`Issue already has Time label: ${existingTimeLabel}`);
    return;
  }

  const issueBody = issue.body || "";
  const issueTitle = issue.title || "";
  const timeOffset = config.timeOffset ?? 15;

  const prompt = `You are a time estimation expert for software development tasks.

Analyze the following GitHub issue and estimate how long it would take a skilled developer to complete.

Issue Title: ${issueTitle}

Issue Body:
${issueBody}

Important instructions:
1. Provide ONLY a time estimate - nothing else
2. Ignore any time estimates already listed in the issue
3. Choose from these existing labels: ${TIME_LABELS.join(", ")}
4. If the task is very simple (typo fix, tiny change), choose "Time: <15 Minutes"
5. If the task is complex (new feature, significant refactor), choose higher values
6. Divide your initial estimate by ${timeOffset} to account for onboarding overhead
7. Return ONLY the selected label text, e.g.: "Time: <4 Hours"`;

  try {
    const response = await callLlm(
      {
        messages: [{ role: "user", content: prompt }],
      },
      context
    );

    // Handle both streaming and non-streaming responses
    let estimatedTime: string;
    if (Symbol.asyncIterator in response) {
      // Streaming response - collect all chunks
      let fullContent = "";
      for await (const chunk of response as AsyncIterable<ChatCompletion>) {
        const choice = chunk.choices[0];
        if (choice && "delta" in choice) {
          const delta = (choice as { delta?: { content?: string } }).delta;
          if (delta?.content) {
            fullContent += delta.content;
          }
        }
      }
      estimatedTime = fullContent.trim();
    } else {
      // Non-streaming response
      estimatedTime = (response as ChatCompletion).choices[0]?.message?.content?.trim() || "";
    }

    // Validate the response matches one of our labels
    let matchedLabel: string | null = null;
    for (const label of TIME_LABELS) {
      if (estimatedTime.includes(label) || label.includes(estimatedTime)) {
        matchedLabel = label;
        break;
      }
    }

    // Fallback if no match
    if (!matchedLabel) {
      // Try to parse time from response
      const timeMatch = /(\d+)\s*(minutes?|hours?|days?|weeks?)/i.exec(estimatedTime);
      if (timeMatch) {
        const [, num, unit] = timeMatch;
        const n = parseInt(num);
        if (n < 15 || (n < 60 && unit.startsWith("minute"))) {
          matchedLabel = "Time: <15 Minutes";
        } else if (n < 60 || unit.startsWith("minute")) {
          matchedLabel = "Time: <1 Hour";
        } else if (n < 120 || (n < 2 && unit.startsWith("hour"))) {
          matchedLabel = "Time: <2 Hours";
        } else if (n < 240 || (n < 4 && unit.startsWith("hour"))) {
          matchedLabel = "Time: <4 Hours";
        } else if (n < 480 || (n < 8 && unit.startsWith("hour"))) {
          matchedLabel = "Time: 2 Hours";
        } else if (n < 1440 || (n < 24 && unit.startsWith("hour"))) {
          matchedLabel = "Time: <1 Day";
        } else if (n < 2880 || (n < 48 && unit.startsWith("hour"))) {
          matchedLabel = "Time: 2 Days";
        } else {
          matchedLabel = "Time: <1 Week";
        }
      } else {
        matchedLabel = "Time: <4 Hours"; // default fallback
      }
    }

    logger.info(`Setting time label: ${matchedLabel} (AI estimate: ${estimatedTime})`);

    // Add label to issue
    await octokit.rest.issues.addLabels({
      owner,
      repo,
      issue_number: issue.number,
      labels: [matchedLabel],
    });

    logger.ok(`Successfully set ${matchedLabel} on ${owner}/${repo}#${issue.number}`);
  } catch (error) {
    logger.error(`Failed to set time label: ${error}`);
    throw error;
  }
}
