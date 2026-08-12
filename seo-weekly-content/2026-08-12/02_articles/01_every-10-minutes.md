---
title: Cron Expression for cron every 10 minutes
cron: */10 * * * *
primary_keyword: cron every 10 minutes
---

# How to Run a Cron Job Every 10 Minutes

If you need to trigger a task every 10 minutes, the standard cron expression is:

```
*/10 * * * *
```

This expression tells `crond` to execute your command at minutes 0, 10, 20, 30, 40, and 50 of every single hour, every day of the year.

Here is how the five fields break down:

| Field | Value | Description |
| --- | --- | --- |
| Minute | `*/10` | Every 10th minute (0, 10, 20, 30, 40, 50) |
| Hour | `*` | Every hour |
| Day of Month | `*` | Every day |
| Month | `*` | Every month |
| Day of Week | `*` | Every day of the week |

If you are new to parsing cron syntax, check out our <a href="/guide">complete cron guide</a> to see how wildcards and step values behave across different cron implementations.

## How the `*/10` Step Operator Works

Standard cron fields take numbers or ranges. The forward slash (`/`) introduces a step value. 

When you write `*/10` in the minute column, cron takes the full minute range (`0-59`, represented by `*`) and steps through it in increments of 10. It evaluates directly to `0,10,20,30,40,50`.

A frequent mistake is dropping the asterisk and writing `10 * * * *`. That will not run your script every 10 minutes. Instead, it runs your script exactly once per hour when the wall clock hits 10 minutes past the hour—which behaves more like a job scheduled for <a href="/cron/every-hour">every hour</a>.

## Real-World Use Cases

A 10-minute interval works best for tasks that need regular execution without hammering external APIs or running up massive cloud compute bills.

*   **Draining SQS or RabbitMQ Queues:** If you run background tasks that ingest low-priority batch jobs, running a consumer every 10 minutes prevents queue lag while giving your DB time to breathe between runs.
*   **Syncing Third-Party API Data:** Fetching updated exchange rates, SaaS webhooks, or sync state from an external REST endpoint without hitting strict vendor rate limits.
*   **Flushing Application Metrics:** Aggregating in-memory metrics stored in Redis (like active session counts or cache hits) and flushing them into PostgreSQL or ClickHouse for long-term storage.

## The Process Overlap Footgun

The biggest issue with short intervals like `*/10 * * * *` is process overlap. 

If your script usually takes 30 seconds, everything runs fine. But what happens if a database query locks up or an API endpoint hangs for 12 minutes? 

When minute 10 hits, cron fires off a second instance of your script alongside the hung process. At minute 20, a third instance starts. Within an hour, your server runs out of memory, maxes out CPU utilization, or exhausts its database connection pool.

To fix this, lock your script executions using Linux’s `flock` tool. It prevents a new process from starting if an earlier run is still holding the file lock.

Open your user crontab:

```bash
crontab -e
```

Wrap your command with `flock`:

```bash
*/10 * * * * flock -n /tmp/my_job.lock /usr/bin/python3 /var/www/scripts/sync_data.py >> /var/log/my_job.log 2>&1
```

The `-n` flag tells `flock` to fail immediately (non-blocking) if the lock file is busy. If the previous 10-minute run is still executing, the new execution exits cleanly without stacking up parallel jobs.

Also, keep in mind that cron uses a minimal default environment. Always specify absolute paths for your binaries (like `/usr/bin/python3` instead of `python3`), or explicitly set your `PATH` variable at the top of your crontab file.
