---
title: Cron Expression for cron every 2 hours
cron: 0 */2 * * *
primary_keyword: cron every 2 hours
---

# How to Set Up a Cron Job Every 2 Hours: 0 */2 * * *

If you need to run a task every 2 hours, the standard cron expression is `0 */2 * * *`.

It executes at minute zero of every second hour—specifically 00:00, 02:00, 04:00, 06:00, 08:00, 10:00, 12:00, 14:00, 16:00, 18:00, 20:00, and 22:00 UTC (or whatever your system timezone is set to).

Here is the exact breakdown of how the fields work and how to avoid breaking your production servers with it.

## Breaking Down `0 */2 * * *`

Standard cron syntax uses five fields separated by spaces. Here is how `0 */2 * * *` parses out:

* `0`: **Minute.** Matches minute 0 (the top of the hour).
* `*/2`: **Hour.** The `*/2` syntax uses a step operator (`/`), meaning "every 2 hours" starting from hour 0 (midnight).
* `*`: **Day of the month.** Matches every day of the month.
* `*`: **Month.** Matches every month.
* `*`: **Day of the week.** Matches every day of the week (Sunday through Saturday).

If you are new to step values or want a refresher on cron syntax rules, read our <a href="/guide">complete cron guide</a>.

## The Most Common Trap: `* */2 * * *`

The single biggest mistake developers make with this pattern is putting an asterisk in the minute field instead of a zero:

```bash
# BAD: This does NOT run once every 2 hours!
* */2 * * * /usr/local/bin/my-script.sh
```

In cron, `*` means "every possible value." Placing an asterisk in the minute field tells crontab to run your script **every single minute** during that active hour. 

Instead of running 12 times a day, your script runs 60 times in a row between 02:00 and 02:59, stays silent for an hour, and then runs another 60 times between 04:00 and 04:59. That triggers 720 runs a day. If that script calls an external API with strict rate limits or kicks off a heavy data build, you will crash services or blow through API quotas. Always explicitly set the minute field.

## Real-World Use Cases

Running a process <a href="/cron/every-hour">every hour</a> is sometimes too aggressive, while running it <a href="/cron/every-day-at-midnight">every day at midnight</a> leaves your data too stale. Two-hour intervals hit the sweet spot for intermediate background work.

### 1. Ingesting Third-Party API Data
If you sync exchange rates, product inventory feeds, or weather data, pulling every hour might waste bandwidth or burn API credits. Running every two hours keeps the system fresh enough for users while cutting API calls in half.

```bash
# Pull third-party catalog updates every 2 hours
0 */2 * * * /usr/bin/node /app/scripts/sync-inventory.js >> /var/log/inventory.log 2>&1
```

### 2. Cleaning Out Temporary File Storage
High-volume web applications accumulate temporary uploads, converted media, or PDF renders. Waiting 24 hours to scrub `/tmp` risks running out of inodes or disk space during traffic spikes. A two-hour cleanup keeps storage lean.

```bash
# Purge temporary upload files older than 120 minutes
0 */2 * * * find /tmp/uploads -type f -mmin +120 -delete
```

### 3. Cache Pre-generation
If you serve heavy analytical dashboards, rebuilding complex Redis caches every 2 hours keeps page loads fast for users without hammering the primary Postgres or MySQL database constantly.

## Pro Tip: Offset the Minute Field

Thousands of cron jobs around the world are set to run exactly on minute `0`. If you operate multiple microservices or rely on shared database clusters, having everything trigger at `00:00`, `02:00`, and `04:00` causes CPU spikes and database lock contention (the "thundering herd" problem).

To smooth out server load, offset the minute to something arbitrary like `17` or `42`:

```bash
# Runs every 2 hours, at 17 minutes past the hour (00:17, 02:17, 04:17...)
17 */2 * * * /usr/local/bin/sync-job.sh
```

This tiny adjustment runs your task with identical frequency while dodging system-wide resource contention.
