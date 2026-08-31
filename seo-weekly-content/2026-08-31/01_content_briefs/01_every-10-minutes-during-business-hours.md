# Content Brief: cron every 10 minutes during business hours

**Target Keyword:** cron every 10 minutes during business hours  
**Cron Expression:** `*/10 9-17 * * 1-5`  
**Target URL:** `/cron/every-10-minutes-during-business-hours`  

**Search Intent:** Developers and sysadmins seeking an exact cron schedule to execute a script every 10 minutes exclusively during office hours (9 AM to 5 PM, Monday through Friday), along with syntax breakdowns and production setup examples.

**Competition Level:** low  

**Why This Keyword:** This combines three dimensions (sub-hour interval, hourly range, weekday filter) into a single query. Most generic cron sites only target single-dimension schedules, leaving specific business-hour combinations easy to rank for.

**Proposed H1:** Cron Schedule: Run Every 10 Minutes During Business Hours (`*/10 9-17 * * 1-5`)

**Meta Title:** Cron Every 10 Mins Business Hours: */10 9-17 * * 1-5  
**Meta Description:** Learn how to configure `*/10 9-17 * * 1-5` to run jobs every 10 minutes during business hours (9-5, Mon-Fri) with practical examples for systemd and cronie.  

## Article Outline

1. ## Breaking Down `*/10 9-17 * * 1-5`
2. ## Handling Timezone Differences (UTC vs. Local Time)
3. ## Preventing Job Overlaps with `flock`
4. ## Production Setup: Standard Cronie vs Systemd Timers
5. ## Modern App Schedulers: Celery & Sidekiq Equivalents

## Example Real-World Use Cases

* **Helpdesk and Lead Syncing:** Polling third-party ticketing tools or CRMs every 10 minutes during active office hours (9 AM to 5 PM, Monday–Friday) using `cronie` or application background workers like `Sidekiq` and `Celery`.
* **Resource-Conscious API Polling:** Running high-frequency batch syncs during working hours while wrapping jobs in `flock` to ensure stuck HTTP requests don't stack up processes.
* **Workday System Monitoring:** Triggering internal status checks during active operational hours with `systemd timers` to avoid flooding logs or wasting resources on weekends.

## Internal Links to Recommend

* Anchor on high-frequency options: Reference [/cron/every-5-minutes](/cron/every-5-minutes) when comparing different sub-hour interval strategies.
* Anchor on hourly/daily schedules: Link to [/cron/every-hour](/cron/every-hour) and [/cron/every-day-at-midnight](/cron/every-day-at-midnight) for broader schedule references.
* Anchor on calendar filters: Point to [/cron/weekdays-only](/cron/weekdays-only) for details on filtering out weekends and [/cron/first-day-of-month](/cron/first-day-of-month) for monthly reporting runs.
* Anchor on complete rules: Cross-reference [/guide](/guide) for a full breakdown of standard syntax and edge cases.

## Voice & Tone

Casual, peer-to-peer developer tone—like explaining a crontab entry over Slack. Mix short, direct statements with pragmatic technical explanations. Use concrete command-line snippets and real software names. Avoid fluff, unnecessary adjectives, or marketing spin.
