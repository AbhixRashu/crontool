---
title: Cron Expression for cron schedule first day of every quarter at midnight
cron: 0 0 1 1,4,7,10 *
primary_keyword: cron schedule first day of every quarter at midnight
---

# Cron Schedule for the First Day of Every Quarter at Midnight

When you need a scheduled job to fire right at the start of a new quarter—January 1, April 1, July 1, and October 1 at 00:00—you use this cron expression:

`0 0 1 1,4,7,10 *`

If you are already familiar with schedules like <a href="/cron/every-day-at-midnight">every day at midnight</a>, this expression follows the same fundamental syntax while targeting specific months. Below is a breakdown of how the fields evaluate, the common pitfalls to avoid in production, and standard use cases for quarterly jobs.

## How the Expression Works

Standard crontab expressions consist of five fields separated by spaces: minute, hour, day of the month, month, and day of the week.

| Field | Value | Description |
| --- | --- | --- |
| Minute | `0` | Top of the hour (0th minute) |
| Hour | `0` | Midnight (00:00 / 12:00 AM) |
| Day of Month | `1` | 1st day of the month |
| Month | `1,4,7,10` | January, April, July, and October |
| Day of Week | `*` | Any day of the week |

The comma operator in `1,4,7,10` acts as an explicit list match. The system clock continuously evaluates the cron daemon, but the execution triggers only when all five conditions align simultaneously: minute 0, hour 0, day 1, and one of the specified quarter-starting months.

For a deeper dive into ranges, step values, and field syntax, check out our <a href="/guide">complete cron guide</a>.

## Real-World Use Cases

Quarterly tasks are common in data infrastructure, finance, and security compliance. Here are three practical implementations.

### 1. Financial Quarter Closing
At 00:00 on April 1, your backend needs to lock Q1 transaction ledgers, aggregate revenue figures, and build quarterly report tables in PostgreSQL.

```bash
0 0 1 1,4,7,10 * /usr/local/bin/node /app/scripts/close-quarterly-books.js --env=production
```

Running at midnight immediately after the quarter ends guarantees no late-arriving API requests distort the historical dataset.

### 2. SaaS Quota and Credit Resets
If your SaaS business provides enterprise accounts with 90-day rolling API credits or storage quotas, you need to reset those keys on quarter boundaries.

```bash
0 0 1 1,4,7,10 * redis-cli EVALSHA $(cat /app/lua/reset_quarterly_usage.sha) 0
```

### 3. Log Archival and Compliance Snapshots
Frameworks like SOC2 and ISO 27001 often mandate long-term cold storage snapshots of security logs every 90 days. A cron entry can pull hot logs from Elasticsearch, compress them, and ship them off to AWS S3 Glacier.

```bash
0 0 1 1,4,7,10 * /app/bin/archive-audit-logs.sh --destination=s3://company-glacier-vault/
```

## Pitfalls and Gotchas

### Server Timezones
Cron executes according to the system time of the machine or container running the daemon. If your server runs on UTC, `0 0 1 1,4,7,10 *` fires at 00:00 UTC. If your finance team operates on US Eastern Time (UTC-5/UTC-4), this job will actually run on the evening of the *previous* day (December 31, March 31, June 30, or September 30 at 7:00 PM or 8:00 PM). Explicitly force UTC across server environments or handle timezone offsets in application logic.

### AWS EventBridge Syntax Differences
Standard Vixie cron uses 5 fields. If you are scheduling an AWS EventBridge Rule or CloudWatch Event, AWS uses a 6-field format and requires a wildcard `?` in either the day-of-month or day-of-week field to avoid ambiguity.

Passing `0 0 1 1,4,7,10 *` to AWS will fail validation. The correct EventBridge syntax is:

`cron(0 0 1 1,4,7,10 ? *)`

### Silent Failures and Idempotency
Because this job only runs four times a year, a silent failure can go undetected for months. Always wrap quarterly execution scripts with monitoring hooks (e.g., Sentry, Healthchecks.io, or Datadog alerts) and ensure the script is idempotent so manual reruns after a crash do not duplicate data.
