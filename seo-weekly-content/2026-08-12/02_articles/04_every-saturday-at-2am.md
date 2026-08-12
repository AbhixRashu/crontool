---
title: Cron Expression for cron every saturday at 2am
cron: 0 2 * * 6
primary_keyword: cron every saturday at 2am
---

# Cron Expression: Every Saturday at 2 AM

When you need heavy maintenance scripts, full database backups, or log rotations to run once a week without destroying your API response times, Saturday at 2 AM is usually the sweet spot. Traffic drops off for most applications, giving your server plenty of headroom before Monday morning surges hit.

The exact syntax for running a job every Saturday at 2:00 AM is:

`0 2 * * 6`

Here is how those five fields break down under standard Vixie cron parsing.

## Breaking Down `0 2 * * 6`

Cron expressions follow a five-field format from left to right: minute, hour, day of the month, month, and day of the week.

* **Minute (`0`)**: Sets execution to minute zero (the top of the hour).
* **Hour (`2`)**: Specifies 2 AM using 24-hour notation (`2` means 02:00).
* **Day of Month (`*`)**: A wildcard meaning every day of the month is valid.
* **Month (`*`)**: A wildcard meaning every month from January through December.
* **Day of Week (`6`)**: Specifies Saturday. Standard cron uses `0` for Sunday through `6` for Saturday.

If you need a refresher on how cron handles wildcards across different system daemons, check out our <a href="/guide">complete cron guide</a>.

## Common Footguns with Saturday 2 AM Jobs

Running tasks at 2 AM once a week looks straightforward, but two main failure modes trip up ops teams in production.

### 1. The Daylight Saving Time Trap
If your server clock uses local time (like `America/New_York`), 2:00 AM is a hazardous execution window. On the spring-forward night, local time jumps directly from 1:59:59 AM to 3:00:00 AM. Because 2:00 AM never occurs, the cron daemon skips your script entirely.

Conversely, during the fall-back transition, 2:00 AM happens twice. Depending on your Linux distribution and cron implementation, your job might execute twice in a single night.

**The Fix:** Always set your server hardware and system clocks to UTC. UTC does not observe daylight saving shifts, keeping your 2 AM executions predictable year-round.

### 2. Zero vs. Seven Day Indexing
In standard `crontab`, `0` is Sunday, `1` is Monday, and `6` is Saturday. However, some non-standard frameworks (like Spring Scheduler or older Solaris cron implementations) interpret `1` as Sunday or allow `7` for Saturday. Double-check your runtime before scheduling to avoid running weekend tasks on Friday or Sunday.

## Real-World Use Cases

Here is how you actually use `0 2 * * 6` in production environments.

### PostgreSQL Heavy Vacuuming
Running `VACUUM FULL` locks tables and consumes massive I/O capacity. You cannot run this during peak weekday hours like you would with lightweight jobs configured to run <a href="/cron/every-day-at-midnight">every day at midnight</a>.

```bash
# Run PostgreSQL vacuum full every Saturday at 2 AM
0 2 * * 6 postgres vacuumdb --all --full --analyze
```

### S3 Access Log Offloading
Application servers produce massive access logs over seven days. Storing them locally keeps disk usage high. Offloading weekly archives to AWS S3 frees up block storage.

```bash
0 2 * * 6 /usr/local/bin/archive_logs_to_s3.sh >> /var/log/s3_upload.log 2>&1
```

### Docker Build Cache Cleanup
CI/CD build nodes accumulate dangling image layers over time. A weekly purge prevents disk-full alerts from paging your on-call engineer at 4 AM on Sunday.

```bash
0 2 * * 6 root docker system prune -af --filter "until=168h"
