---
title: Cron Expression for cron every friday at 5pm
cron: 0 17 * * 5
primary_keyword: cron every friday at 5pm
---

# Cron Expression for Every Friday at 5 PM: 0 17 * * 5

Need to schedule a job to run right as the workweek wraps up? The standard cron expression to run **every Friday at 5 PM** is:

`0 17 * * 5`

Let's break down how each field works, look at practical production use cases, and cover a couple of footguns that frequently catch devs off guard.

## Breakdown of `0 17 * * 5`

Standard cron syntax relies on five fields separated by spaces: minute, hour, day of the month, month, and day of the week.

```text
 0  17  *  *  5
 │   │  │  │  └───── Day of week (5 = Friday)
 │   │  │  └──────── Month (every month)
 │   │  └─────────── Day of month (every day)
 │   └────────────── Hour (17 = 5 PM in 24-hour time)
 └────────────────── Minute (0 = top of the hour)
```

Here is why each field is set the way it is:

* **Minute (`0`)**: Sets execution to the top of the hour. If you put `*` here, your script will execute every minute between 5:00 PM and 5:59 PM.
* **Hour (`17`)**: Uses 24-hour military notation. `17` corresponds to 5 PM. Setting this to `5` would cause your script to run at 5 AM instead.
* **Day of Month (`*`)**: The asterisk acts as a wildcard, meaning the job can run on any numerical date.
* **Month (`*`)**: Another wildcard, meaning the schedule applies every month of the year.
* **Day of Week (`5`)**: In standard cron, `0` is Sunday, `1` is Monday, and `5` is Friday.

## Real-World Use Cases

Running jobs at 5:00 PM on Friday is standard practice for end-of-week routines, cleanup tasks, and reporting. Here are three common scenarios:

### 1. Generating Weekly Digest Reports
If your application compiles weekly operational metrics or invoice summaries, you usually want those compiled right before the team logs off. A Python or Node script executed by cron can pull from Postgres, generate a PDF, and push it to an S3 bucket or Slack channel:

```bash
0 17 * * 5 /usr/bin/python3 /app/scripts/generate_weekly_report.py
```

### 2. Pre-Weekend Database Snapshots
While you might already run scheduled jobs <a href="/cron/every-day-at-midnight">every day at midnight</a>, taking a dedicated snapshot right at the end of the Friday workday ensures you have a clean state preserved right before code pushes freeze for the weekend.

### 3. Activating Deployment Freezes
To prevent accidental late-Friday pushes that ruin weekends, teams often use a Friday 5 PM cron job to set a deployment lock flag or call a API endpoint that blocks production merges until Monday morning. (If you want to run tasks continuously across the workweek, check out how to set schedules for <a href="/cron/weekdays-only">weekdays only</a>).

## Common Pitfalls and Footguns

### Time Zone Misalignments
This is the single most common failure mode. Server clocks on AWS, GCP, or bare-metal boxes default to UTC. 

If your server runs in UTC and you are located in US Eastern Time (UTC-5), `0 17 * * 5` will actually fire at 12:00 PM local time. If you want it to trigger at 5 PM local time, you must calculate the UTC equivalent (22:00 UTC) or explicitly declare the timezone in your crontab if your cron daemon supports `CRON_TZ`:

```bash
CRON_TZ=America/New_York
0 17 * * 5 /app/scripts/end-of-week-task.sh
```

### Missing Log Redirection
Cron executes commands in a minimal environment without an active TTY. If your command prints output or throws an unhandled error, that output gets sent to local mail—which is often unmonitored or unconfigured on modern cloud servers. 

Always pipe stdout and stderr to a file so you can inspect failures on Monday morning:

```bash
0 17 * * 5 /usr/local/bin/weekly-cleanup.sh >> /var/log/weekly-cleanup.log 2>&1
```

Need a refresher on wildcard rules, non-standard flags, or step values? Check out our <a href="/guide">complete cron guide</a> to get full control over your server schedules.
