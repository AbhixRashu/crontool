---
title: Cron Expression for cron every 10 minutes business hours
cron: */10 9-17 * * 1-5
primary_keyword: cron every 10 minutes business hours
---

# Cron Expression: Run Every 10 Minutes During Business Hours

If you need a background task to run every 10 minutes between 9 AM and 5 PM, Monday through Friday, here is the exact schedule string you need:

`*/10 9-17 * * 1-5`

It is simple on the surface, but standard crontab syntax has a few edge cases here that break production pipelines if you aren't paying attention. Let's break down how each field works and where developers usually get tripped up.

## Field Breakdown

Standard cron expressions use five fields separated by spaces:

```text
*  *  *  *  *
|  |  |  |  +-- Day of week (0 - 6 or 1 - 5)
|  |  |  +----- Month (1 - 12)
|  |  +-------- Day of month (1 - 31)
|  +----------- Hour (0 - 23)
+-------------- Minute (0 - 59)
```

Here is how `*/10 9-17 * * 1-5` translates:

*   **Minute (`*/10`)**: The step operator `*/10` fires the job every time the minute counter is divisible by 10 (`:00`, `:10`, `:20`, `:30`, `:40`, `:50`).
*   **Hour (`9-17`)**: Matches any hour from 9 AM through 5 PM inclusive. 
*   **Day of Month (`*`)**: Runs on any day of the month.
*   **Month (`*`)**: Runs every month of the year.
*   **Day of Week (`1-5`)**: Restricts execution to weekdays—Monday (1) through Friday (5). For more details on day filtering, check out our guide on <a href="/cron/weekdays-only">weekdays only</a> scheduling.

## The Hour 17 Footgun

Here is the most common mistake with this expression: `9-17` does not stop at 5:00 PM. 

In cron syntax, `9-17` includes the entire 17th hour. That means your job runs at 17:00, 17:10, 17:20, 17:30, 17:40, and 17:50. If your office cuts off strictly at 5:00 PM and you do not want tasks running past 4:50 PM, change the hour range to `9-16`:

`*/10 9-16 * * 1-5`

This runs the last tick of the day at 16:50 (4:50 PM).

## Server Timezone Gotchas

Cron daemons run on the host system's system clock. If your application server lives in AWS us-east-1 and defaults to UTC, `9-17` runs between 9:00 UTC and 17:50 UTC. That is 5:00 AM to 1:50 PM EST.

Check your server's current timezone with `date` or `timedatectl` before dropping this in system crontab (`/etc/crontab`). If you use systemd timers or application-level schedulers like Celery or Sidekiq, explicitly set the target timezone in the configuration file.

If you are building complex schedules or want a refresher on syntax rules, check out our <a href="/guide">complete cron guide</a>.

## Real-World Use Cases

### 1. Polling a Support Desk Queue
When customer support operates 9 to 5, you don't need ticket SLAs escalating at 2 AM on a Sunday. 

```bash
# Poll Zendesk API every 10 minutes during office hours
*/10 9-17 * * 1-5 /usr/bin/python3 /app/scripts/check_urgent_tickets.py >> /var/log/tickets.log 2>&1
```

### 2. Batch Processing Staged Webhook Events
High-volume SaaS webhooks often hit a staging table in PostgreSQL or MySQL. Processing them in 10-minute bursts keeps server load predictable during peak user activity.

```bash
# Process inbound webhook batch
*/10 9-17 * * 1-5 /usr/local/bin/node /app/dist/jobs/processWebhooks.js
```

### 3. Syncing Inventory with External Vendors
If you work with suppliers who update stock levels periodically throughout the workday, a 10-minute polling cycle keeps your database reasonably fresh without slamming vendor APIs.

## Preventing Overlapping Execution

If your script takes longer than 10 minutes to run—say, due to API rate limiting or heavy DB locks—cron will kick off a second instance while the first is still running.

Wrap your command in `flock` to prevent concurrency problems:

```bash
*/10 9-17 * * 1-5 flock -n /tmp/job_sync.lock /usr/bin/python3 /app/sync.py
```

If the lock file is busy, `flock` skips the run until the next 10-minute interval.
