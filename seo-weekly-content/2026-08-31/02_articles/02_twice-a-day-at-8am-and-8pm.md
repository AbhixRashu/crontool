---
title: Cron Expression for cron twice a day at 8am and 8pm
cron: 0 8,20 * * *
primary_keyword: cron twice a day at 8am and 8pm
---

# Cron Expression: Run Twice a Day at 8 AM and 8 PM

If you need a command or script to run twice a day—specifically at 8:00 AM and 8:00 PM—here is the exact cron expression:

```text
0 8,20 * * *
```

This schedule triggers your job at 08:00 and 20:00 every day of the year. It uses standard 24-hour notation, splitting the hour field with a comma to target both morning and evening runs.

## Breaking Down `0 8,20 * * *`

Standard cron expressions use five fields separated by spaces. Here is how this specific string breaks down:

| Field | Value | Meaning |
| :--- | :--- | :--- |
| **Minute** | `0` | At the top of the hour (minute 0). |
| **Hour** | `8,20` | At 8 AM (8) and 8 PM (20). |
| **Day of Month** | `*` | Every day of the month. |
| **Month** | `*` | Every month of the year. |
| **Day of Week** | `*` | Every day of the week. |

The minute field must be set to `0`. If you leave it as `*`, system cron will execute your command *every single minute* during the 8:00 AM hour and the 8:00 PM hour. That means 120 executions per day instead of two.

The hour field uses a comma-separated list (`8,20`). Cron reads this as "run at hour 8 AND hour 20".

If you are new to syntax details like step values, lists, or ranges, read our <a href="/guide">complete cron guide</a> to see how all five fields interact.

## Practical Use Cases

Running a task at 8 AM and 8 PM fits business workflows aligned with standard shift changes or daily operational cycles.

### 1. Database Backups Before and After Business Hours
A mid-sized e-commerce store needs lightweight database snapshots. Running a full backup mid-day hits CPU performance during peak customer traffic.
- **8:00 AM:** Takes a fresh snapshot before customer support and office staff log in.
- **8:00 PM:** Captures the day's transactions after peak buying hours drop off.

`crontab -e` entry:
```bash
0 8,20 * * * /usr/local/bin/pg_dump -U postgres app_db > /backups/db_$(date +\%Y\%m\%d_\%H\%M).sql
```

### 2. E-Commerce Inventory Synchronization
An online shop pulls inventory levels from an external ERP warehouse.
- **8:00 AM:** Syncs morning physical warehouse counts before orders start shipping.
- **8:00 PM:** Updates web stock counts after late-afternoon warehouse dispatches complete.

### 3. Queue Warmup and Flush
Background workers (like Redis queues processing batch emails) often need structured flushing. You can trigger a cleanup script twice daily to purge completed jobs, clear old Redis keys, and warm up caches before traffic spikes.

If your workloads require faster iteration cycles—say, pulling live inventory rates—you might want to execute tasks <a href="/cron/every-hour">every hour</a> instead.

## Common Pitfalls and Footguns

### Timezone Confusion (The UTC Trap)
Cron executes based on the local system time of the server hosting it.
- Most cloud servers (AWS EC2, DigitalOcean, GCP) default to UTC.
- If your server runs UTC and you set `0 8,20 * * *`, your job runs at 08:00 UTC and 20:00 UTC.
- If you are in New York (EST/EDT), 08:00 UTC is actually 3:00 AM or 4:00 AM local time.

To fix this, check your server timezone with `date`. Either update the server timezone, adjust the hour numbers relative to UTC, or set the `TZ` environment variable at the top of your crontab:

```bash
TZ=America/New_York
0 8,20 * * * /home/deploy/scripts/sync.sh
```

### 12-Hour Notation Errors
Cron does not support `AM` or `PM` suffixes. Writing `0 8,8 * * *` simply runs the job once at 8 AM (since 8 is duplicated). Always convert PM times to 24-hour format (8 PM = 20).

### Overlapping Long-Running Jobs
If your script takes 45 minutes to process batch data, 8 AM and 8 PM give you 12 hours of buffer time between runs. However, if your script hangs indefinitely due to a network timeout, the 8 PM process will launch alongside the frozen 8 AM process.

Wrap long-running tasks with `flock` to prevent concurrent execution:

```bash
0 8,20 * * * flock -n /tmp/myjob.lock /usr/local/bin/python3 /app/process_data.py
```

If you decide twice-a-day runs are too frequent for your maintenance tasks, consider running your scripts <a href="/cron/every-day-at-midnight">every day at midnight</a> instead.
