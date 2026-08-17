---
title: Cron Expression for cron schedule every 10 minutes during business hours
cron: */10 9-17 * * 1-5
primary_keyword: cron schedule every 10 minutes during business hours
---

# Cron Schedule Every 10 Minutes During Business Hours (`*/10 9-17 * * 1-5`)

Need to run a task frequently while your team is actively working, without pounding your database at 3 AM on Sunday? A **cron schedule every 10 minutes during business hours** handles this pattern cleanly. 

The exact cron expression for this schedule is:

`*/10 9-17 * * 1-5`

This string fires your job every 10 minutes between 9:00 AM and 5:50 PM, Monday through Friday.

## How the Expression Works

Standard Vixie cron uses five fields: minute, hour, day of the month, month, and day of the week. Here is how this specific syntax parses out:

* **Minute (`*/10`)**: The step operator `*/10` tells cron to fire on every minute divisible by 10 (0, 10, 20, 30, 40, and 50).
* **Hour (`9-17`)**: A range specification matching hours 9 through 17 in 24-hour time (9:00 AM to 5:50 PM execution window).
* **Day of Month (`*`)**: A wildcard matching every day of the month.
* **Month (`*`)**: A wildcard matching every month of the year.
* **Day of Week (`1-5`)**: Specifies Monday (1) through Friday (5).

If you are working with non-standard syntax or predefined macros, check out our <a href="/guide">complete cron guide</a> for a full breakdown of field positions and special operators.

## Common Footguns and Edge Cases

While `*/10 9-17 * * 1-5` looks simple on paper, three real-world gotchas frequently surface in production.

### 1. The 17:50 Execution Trap
The hour range `9-17` includes the entire 17th hour. Cron will execute at 17:00, 17:10, 17:20, 17:30, 17:40, and 17:50. If your office closes at 5:00 PM sharp and you do not want jobs running past that point, change the range to `9-16`. With `9-16`, the final run of the day occurs at 16:50 (4:50 PM).

### 2. Timezone Mismatches (UTC vs. Local Time)
Cron runs against the system clock. If your EC2 instance or Kubernetes node is set to UTC—which is standard—`9-17` means 9:00 AM UTC to 5:50 PM UTC. If your office is in US Eastern Time (UTC-5), your job runs between 4:00 AM and 12:50 PM local time. Set your crontab timezone explicitly using `CRON_TZ=America/New_York` at the top of your file, or offset the hour range manually.

### 3. Overlapping Script Runs
Every 10 minutes gives your script a 600-second execution window. If an external API stalls or a database query hangs, cron will launch a second instance at minute 10 while the minute 0 process is still running. Avoid process stacking by wrapping your command with `flock`:

```bash
*/10 9-17 * * 1-5 flock -n /tmp/job_sync.lock /usr/local/bin/sync-data.sh
```

## Real-World Use Cases

Here are three concrete examples where this execution schedule fits naturally:

* **Syncing CRM Leads**: Pulling fresh updates from an external queue into Hubspot every 10 minutes during work hours keeps sales reps updated without burning through your API quota overnight.
* **Support Ticket Escalations**: Polling Zendesk or PagerDuty for unassigned high-priority tickets and posting them to an active Slack channel during office hours.
* **Cost-Aware Telemetry Scraping**: Ingesting high-resolution app performance metrics into Datadog or Prometheus during heavy workday traffic, while letting the schedule idle on weekends to save on log volume costs.

If you need to drop the 10-minute cadence and run tasks all day long on workdays, switch over to a <a href="/cron/weekdays-only">weekdays only</a> schedule instead.
