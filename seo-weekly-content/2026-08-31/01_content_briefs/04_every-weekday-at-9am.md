# Content Brief: cron every weekday at 9am

- **Target keyword:** cron every weekday at 9am
- **Cron expression:** `0 9 * * 1-5`
- **Target URL:** /cron/every-weekday-at-9am

## Search Intent
Developers are searching for the exact crontab syntax to trigger a job at 9:00 AM Monday through Friday, along with copy-paste examples for their specific tech stack or server environment.

## Competition Level
low

## Why This Keyword
Existing site pages cover broad terms like 'weekdays-only', but developers query specific times for scheduled notifications. Adding specific morning timestamps targets long-tail intent that competitors overlook.

## Proposed H1
Cron Expression for Every Weekday at 9 AM (`0 9 * * 1-5`)

## Meta Title & Meta Description
- **Meta title:** Cron Every Weekday at 9am: `0 9 * * 1-5` Syntax Guide (53 chars)
- **Meta description:** Learn how to use `0 9 * * 1-5` to run cron jobs every weekday at 9 AM. Code examples for Crontab, Celery, Sidekiq, and systemd timers. (138 chars)

## Article Outline
1. ## Syntax Breakdown: How `0 9 * * 1-5` Works
2. ## Setting Up the Cron Job in Standard Crontab (`cronie`)
3. ## Application Schedulers: Celery Beat and Sidekiq Cron Examples
4. ## Modern Linux Scheduling with Systemd Timers
5. ## Preventing Overlapping Runs with `flock`
6. ## Timezone Gotchas and `1-5` vs `MON-FRI` Differences

## Example Real-World Use Cases
- Triggering daily morning standup summaries, Slack notifications, or transactional email digests at 9:00 AM sharp using **Celery** or **Sidekiq**.
- Running morning system health reports, cache-warming routines, or database checks via **cronie** or **systemd timers** before business hours kick into high gear.
- Safeguarding long-running morning data synchronization tasks using **flock** so a delayed job never runs on top of the next day's task.

## Internal Links to Recommend
- `/cron/weekdays-only` – Link when explaining the `1-5` day-of-week range vs alternative syntax options.
- `/cron/every-day-at-midnight` – Link when contrasting weekday morning schedules against daily cleanup tasks.
- `/cron/every-hour` – Link when discussing higher-frequency background task alternatives.
- `/cron/every-5-minutes` – Link when referencing polling or high-frequency job schedules.
- `/cron/first-day-of-month` – Link when covering monthly aggregation jobs alongside daily/weekly schedules.
- `/guide` – Link for developers needing a full deep-dive into standard crontab file formatting.

## Voice & Tone
Casual developer explaining to a colleague; short and long sentences mixed; concrete examples; avoid generic marketing filler.
