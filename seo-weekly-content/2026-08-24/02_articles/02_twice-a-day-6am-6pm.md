---
title: Cron Expression for cron twice a day 6am 6pm
cron: 0 6,18 * * *
primary_keyword: cron twice a day 6am 6pm
---

# How to Run a Cron Job Twice a Day at 6 AM and 6 PM

If you need a schedule for running a task twice a day at 6 AM and 6 PM, the exact cron expression you need is:

`0 6,18 * * *`

This expression tells cron to execute your command at 06:00 and 18:00 every single day. Because crontabs operate on a 24-hour clock, 6 PM translates to hour `18`. Putting a comma between `6` and `18` lets you combine both execution times into a single line instead of clogging your crontab with multiple entries.

## Breaking Down the Five Fields

Standard system cron syntax relies on five distinct fields separated by spaces. Here is how `0 6,18 * * *` breaks down across those fields:

| Field | Value | Description |
| :--- | :--- | :--- |
| **Minute** | `0` | Fires strictly at minute 0 (the top of the hour). |
| **Hour** | `6,18` | Fires at 6 AM (06:00) and 6 PM (18:00). |
| **Day of Month** | `*` | Runs every day of the month (1 through 31). |
| **Month** | `*` | Runs every month (1 through 12). |
| **Day of Week** | `*` | Runs every day of the week (Sunday through Saturday). |

If you ever need a quick refresher on cron syntax rules, our <a href="/guide">complete cron guide</a> covers syntax differences across Linux distributions and BSD variants.

## Common Footguns and Pitfalls

Setting up a job for `cron twice a day 6am 6pm` looks simple enough, but a couple of subtle mistakes trip up developers in production.

### 1. The Minute Wildcard Trap
The single most common bug with this schedule is putting an asterisk in the minute position: `* 6,18 * * *`.

An asterisk means "every value." If you write `* 6,18 * * *`, cron executes your script **every minute** during the 6:00 AM hour and **every minute** during the 6:00 PM hour. Your command will run 120 times a day instead of two. If that task triggers an API integration or a database export, you will hit rate limits or blow up your CPU. Always set explicit minutes like `0`.

### 2. Ignoring Server Timezones
Cron daemons execute tasks according to the host machine's system time. Most production servers run on UTC. 

If your server is set to UTC and you reside in New York (EST), `0 6,18 * * *` will run at 1:00 AM and 1:00 PM local time. Check your system clock using `timedatectl` or `date` before adding the job. If your target host runs UTC and you need UTC execution, you might also look at schedules like running <a href="/cron/every-day-at-midnight">every day at midnight</a> to align tasks with UTC boundaries.

### 3. Using 12-Hour Formatting
Cron does not accept `AM` or `PM` designators. Writing `0 6,6 * * *` will not work as intended; cron deduplicates the numbers and executes the job once at 6:00 AM. Always add 12 to any afternoon or evening hour.

## Real-World Examples

### 1. Shift Change Database Backups
In 24/7 operations, 6 AM and 6 PM often mark shift changes. Dumping production data at these boundaries gives you clean snapshots between work cycles:

```bash
0 6,18 * * * /usr/bin/pg_dump -U postgres production_db > /var/backups/db_shift_$(date +\%Y\%m\%d_\%H\%M).sql
```

### 2. External API Data Syncs
Third-party APIs frequently limit request quotas. If real-time streaming isn't required, syncing inventory or exchange rates twice daily keeps data fresh without burning through your API tier:

```bash
0 6,18 * * * /usr/local/bin/node /app/jobs/sync-rates.js >> /var/log/sync-rates.log 2>&1
```

### 3. Log Rotation and Temp Cleanup
Clearing build artifacts or application logs right before daily traffic spikes hit at 7 AM and 7 PM keeps disk usage predictable:

```bash
0 6,18 * * * find /tmp/app-sessions -type f -mtime +1 -delete
