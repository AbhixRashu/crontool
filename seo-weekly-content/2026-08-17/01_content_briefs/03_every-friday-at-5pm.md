# Content Brief: cron every friday at 5pm

## Target Information
- **Target Keyword:** cron every friday at 5pm
- **Cron Expression:** `0 17 * * 5`
- **Target URL:** `/cron/every-friday-at-5pm`

## Search Intent
Developers and system administrators are looking for the exact cron expression syntax to execute a scheduled task every Friday at 5:00 PM (17:00), along with copy-pasteable configuration examples across common job schedulers.

## Competition Level
low

## Why This Keyword
While 'every Friday' is a standard query, adding a specific time like 5pm (17:00) makes it long-tail and less competitive. It targets explicit developer deployment or reporting workflows.

## Proposed H1
Cron Expression for Every Friday at 5 PM (`0 17 * * 5`)

## Meta Data
- **Meta Title:** Cron Every Friday at 5pm: 0 17 * * 5 Syntax (45 chars)
- **Meta Description:** Schedule tasks every Friday at 5 PM (17:00) using 0 17 * * 5. Code examples for crontab, Celery, Sidekiq, and systemd timers. (142 chars)

## Article Outline
1. ## Breakdown of `0 17 * * 5` Syntax
2. ## Adding `0 17 * * 5` to Your Crontab
3. ## Timezone Gotchas: UTC vs. Local Time at 5 PM
4. ## Implementation in Popular Frameworks & Schedulers
5. ## Preventing Concurrent Execution with `flock`

## Example Real-World Use Cases
- **Weekly Summary Reports (Celery / Sidekiq):** Triggering asynchronous background workers in Python (Celery) or Ruby on Rails (Sidekiq) to generate sales or telemetry summaries every Friday afternoon before the team logs off.
- **System Maintenance & Log Archives (cronie / flock):** Using traditional `cronie` combined with `flock` to safely run disk cleanup, database maintenance, or log rotation scripts on Linux servers at 17:00 without overlapping existing jobs.
- **Non-Production Infrastructure Shutdown (systemd timers):** Configuring `systemd` timers or crontabs to spin down staging environments or idle cloud instances every Friday at 5 PM to save cloud spend over the weekend.

## Internal Links to Recommend
- Primary guide context: `/guide`
- Related time patterns: `/cron/every-day-at-midnight`, `/cron/weekdays-only`
- Monthly/frequency variations: `/cron/first-day-of-month`, `/cron/every-hour`, `/cron/every-5-minutes`

## Voice & Tone
Casual developer explaining to a colleague. Mix short, direct sentences with clear context. Lead with real code blocks and plain syntax breakdowns. Avoid fluff, filler introduction paragraphs, and marketing jargon.
