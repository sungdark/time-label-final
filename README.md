# `@ubiquity-os/time-label`

Automatically sets `Time:` labels on GitHub issues using AI-powered time estimation.

## Overview

This plugin listens for new issues or issue edits and automatically estimates the time required to complete the task using AI (Claude via the UbiquityOS AI endpoint). It then applies the appropriate `Time:` label from the repository's existing label set.

## Features

- **AI-powered estimation**: Uses Claude to analyze issue content and estimate completion time
- **Configurable offset**: Divides the AI's estimate by a configurable factor (default: 15) to account for onboarding overhead
- **Smart label matching**: Matches the estimated time to existing `Time:` labels in the repository
- **Respects existing labels**: Skips labeling if the issue already has a `Time:` label

## Configuration

Add to your `.ubiquibot-config.yml`:

```yaml
plugins:
  - name: time-label
    id: time-label
    uses:
      - plugin: ubiquity-os/time-label@development
        with:
          enabled: true
          timeOffset: 15  # Divide AI estimate by this number
```

### Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `enabled` | boolean | `true` | Enable/disable automatic time labeling |
| `timeOffset` | number | `15` | Divisor for AI time estimates |
| `timeLabels` | array | `null` | Custom list of Time labels (uses repo labels if not specified) |

## Supported Events

- `issues.opened` - When a new issue is created
- `issues.edited` - When an issue is edited (including specification changes)

## Time Labels

The plugin uses existing `Time:` labels in your repository. Examples include:

- `Time: <15 Minutes`
- `Time: <1 Hour`
- `Time: <2 Hours`
- `Time: <4 Hours`
- `Time: 2 Hours`
- `Time: 1 Day`
- `Time: <1 Day`
- `Time: 2 Days`
- `Time: <1 Week`
- `Time: 1 Week`

## How It Works

1. When an issue is opened or edited, the plugin checks if it already has a `Time:` label
2. If not, it sends the issue title and body to the AI
3. The AI estimates the time needed and selects an appropriate label
4. The plugin applies the selected `Time:` label to the issue

## Development

```bash
bun install
bun run build
bun test
```

## Prerequisites

- A good understanding of how the [kernel](https://github.com/ubiquity/ubiquibot-kernel) works
- The Ubiquibot kernel running in your repository

## License

MIT
