---
title: Cron Expression for cron every 6 hours
cron: 0 */6 * * *
primary_keyword: cron every 6 hours
---

# How to Run a Cron Job Every 6 Hours: 0 */6 * * *

Need to run a task four times a day without cluttering your crontab with multiple lines? The standard schedule for **cron every 6 hours** is `0 */6 * * *`.

It triggers at 00:00, 06:00, 12:00, and 18:00 system time. If you just came here to grab the command and move on, here you go:

```bash
0 */6 * * * /usr/local/bin/my-script.sh
```

Let me break down how this syntax works under the hood, point out the classic mistake that trips up developers, and show a few practical ways to use it.

## Breakdown of the Expression

Standard cron uses five fields separated by spaces: `minute hour day-of-month month day-of-week`.

Here is how `0 */6 * * *` decodes across those five slots:

- **`0` (Minute)**: Specifies minute zero. The job runs right on the hour.
- **`*/6` (Hour)**: The `*/` step operator divides the 24-hour day by 6. Starting at hour 0, cron executes at hours 0, 6, 12, and 18.
- **`*` (Day of Month)**: Runs every day of the month.
- **`*` (Month)**: Runs every month of the year.
- **`*` (Day of Week)**: Runs every day of the week.

If you ever need a refresher on cron syntax or want to check step values for other intervals, refer to our <a href="/guide">complete cron guide</a>.

## The #1 Mistake: Using `*` Instead of `0` for Minutes

The single most common footgun with this schedule is putting an asterisk in the first position:

`* */6 * * *`  *(Do not use this unless you want chaos)*

If you write `* */6 * * *`, your script won't run four times a day. It will run **every single minute** during hours 0, 6, 12, and 18. That is 240 executions a day in four violent one-hour bursts. If that script kicks off an un-throttled database export or sends out customer notifications, your server load will spike and your team will get paged.

Always keep that first position pinned to a specific minute value like `0`.

Another detail to check is system time. Cron evaluates schedules against local server time unless your daemon runs on UTC (standard in Docker containers or cloud instances). If your server uses a local timezone with daylight saving changes, your 6-hour interval might temporarily jump to 5 or 7 hours during clock shifts.

## Real-World Use Cases

Running a task every 6 hours sits right in the middle ground between fast schedules like <a href="/cron/every-hour">every hour</a> and daily routines like <a href="/cron/every-day-at-midnight">every day at midnight</a>.

### 1. Database Snapshots for Staging
Staging environments rarely need continuous replication. However, taking only one snapshot per night leaves developers working with outdated datasets during the day. Taking an automated dump every 6 hours gives team members fresh data without putting sustained disk I/O pressure on your staging DB host.

### 2. Aggregating Third-Party API Data
If your app consumes data from strict third-party APIs—like currency exchange rates, weather updates, or stock levels—fetching data every few minutes will quickly burn through your rate limits. Updating your local cache every 6 hours keeps data fresh while staying well inside API quotas.

### 3. Log Rotation on High-Traffic Nodes
Busy Nginx or HAProxy nodes can spit out gigabytes of logs during peak hours. Waiting 24 hours for logrotate to trigger can fill up small root partitions like `/var/log`. Running a log collection or compressed backup job every 6 hours prevents storage bottlenecks.

## Pro Tip: Stagger Your Execution Time

If every server on your infrastructure runs maintenance at `0 */6 * * *`, your network and CPU will experience sudden thundering-herd spikes at 06:00, 12:00, and so on.

Avoid top-of-the-hour congestion by picking an arbitrary minute offset:

```bash
# Runs at 00:23, 06:23, 12:23, and 18:23
23 */6 * * * /usr/local/bin/sync-api.sh
```

Changing `0` to `23` keeps the exact same 6-hour frequency while shifting your job away from everyone else's top-of-the-hour scripts.
