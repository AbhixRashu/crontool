---
title: Cron Expression for twice a day at 6am and 6pm
cron: 0 6,18 * * *
primary_keyword: cron expression twice a day at 6am and 6pm
---

# Cron Expression: Run Twice a Day at 6am and 6pm

Need to trigger a job twice daily—once right as the workday starts and once as things wind down? The exact **cron expression twice a day at 6am and 6pm** is `0 6,18 * * *`.

It is clean, standard across almost every Unix-like system, and keeps your schedule straightforward. Here is how the syntax breaks down under the hood, why the fields work the way they do, and a few nasty footguns to avoid before pushing to production.

## Syntax Breakdown of `0 6,18 * * *`

Standard cron uses five space-separated fields. From left to right, this expression breaks down like this:

| Field | Value | Description |
| :--- | :--- | :--- |
| **Minute** | `0` | Runs at minute 0 (top of the hour). |
| **Hour** | `6,18` | Runs at hour 6 (6:00 AM) and hour 18 (6:00 PM). |
| **Day of Month** | `*` | Runs every day of the month. |
| **Month** | `*` | Runs every month of the year. |
| **Day of Week** | `*` | Runs on every day of the week (Sunday through Saturday). |

The comma in `6,18` is a list operator. It tells the cron daemon to evaluate matching hours as a set rather than a continuous range. When the system clock hits 06:00:00 or 18:00:00, the daemon executes your command.

## Footguns and Common Pitfalls

Cron expressions are notoriously unforgiving. Here are three mistakes developers frequently make with this schedule:

### 1. The Wildcard Minute Mistake (`* 6,18 * * *`)
If you accidentally put an asterisk in the minute field instead of `0`, your command will execute every single minute during the 6 AM and 6 PM hours. That means it will fire 60 times between 6:00 AM and 6:59 AM, and another 60 times between 6:00 PM and 6:59 PM. If your script sends customer notifications or hits a paid third-party API, you will flood inboxes or blow through your rate limits. If you actually need high-frequency runs throughout the day, check out our page on running jobs <a href="/cron/every-hour">every hour</a>.

### 2. Timezone Surprises (UTC vs Local Host Time)
Cron runs against the host system's internal hardware clock or environment timezone setting. Most cloud instances (like AWS EC2 or DigitalOcean droplets) default to UTC. If your host is set to UTC, `0 6,18 * * *` fires at 06:00 UTC and 18:00 UTC. If your team operates in US Eastern Time (UTC-5/UTC-4), your script will execute at 1:00 AM and 1:00 PM local time. Run `date` in your shell to verify server time before setting this up.

### 3. Mixing 12-Hour and 24-Hour Notations
Cron expects 24-hour military notation for hours. Writing `0 6,6 * * *` just deduplicates to `6` and fires once at 6:00 AM. Always use `18` for 6:00 PM.

## Practical Real-World Use Cases

### Pre- and Post-Shift Database Backups
If your application experiences heavy user activity between 8:00 AM and 5:00 PM, running a light database snapshot at 6:00 AM captures overnight changes before peak load hits. A second backup at 6:00 PM preserves all writes made during business hours immediately after traffic cools off. Unlike jobs configured to run <a href="/cron/every-day-at-midnight">every day at midnight</a>, a twice-daily 6 AM / 6 PM cadence keeps your recovery point objective (RPO) under 12 hours without impacting production database performance.

### Morning and Evening Digest Emails
B2B tools frequently aggregate system events into daily digests. A 6 AM run delivers actionable work tasks to team inboxes just as employees log on, while an 18:00 run gives managers a summary of work completed before end-of-day handoffs.

### Cleaning Up Temporary Storage
If your app handles file uploads or temporary exports (like PDF generation), letting temporary files accumulate for weeks can exhaust disk inodes. Running a cleanup shell script twice a day flushes `/tmp` directories or stale S3 presigned upload buckets without dragging down application response times during peak usage.

Need help building more complex schedules or syntax troubleshooting? Read our <a href="/guide">complete cron guide</a> to learn about special characters, step values, and platform differences across Vixie cron, systemd timers, and cloud schedulers.
