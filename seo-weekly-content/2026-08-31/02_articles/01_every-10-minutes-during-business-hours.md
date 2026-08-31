---
title: Cron Expression for cron every 10 minutes during business hours
cron: */10 9-17 * * 1-5
primary_keyword: cron every 10 minutes during business hours
---

# Cron Every 10 Minutes During Business Hours (`*/10 9-17 * * 1-5`)

If you need to schedule a task to run **every 10 minutes during business hours**, the standard cron expression is `*/10 9-17 * * 1-5`.

This schedule triggers your command every 10 minutes, Monday through Friday, starting at 9:00 AM and running through the 5:00 PM hour. It keeps your background processes active when your team is working without wasting server CPU cycles or API rate limits at 2:00 AM on a Sunday.

## Breaking Down the Expression

Standard cron uses five fields separated by spaces. Here is how `*/10 9-17 * * 1-5` breaks down field by field:

*   `*/10` (Minute): Runs on every minute divisible by 10 (`:00`, `:10`, `:20`, `:30`, `:40`, `:50`).
*   `9-17` (Hour): Defines an inclusive range from 9 AM (9) through 5 PM (17).
*   `*` (Day of Month): Fires on any day of the month.
*   `*` (Month): Fires in all 12 months.
*   `1-5` (Day of Week): Restricts execution to <a href="/cron/weekdays-only">weekdays only</a>, where 1 is Monday and 5 is Friday.

If you need a quick refresher on syntax quirks or system differences, check out our <a href="/guide">complete cron guide</a>.

## Watch Out for the "Hour 17" Trap

The most common footgun with `9-17` is assuming the job stops at 5:00 PM sharp. 

Because `17` represents the 5 PM hour, a step value of `*/10` will fire at `17:00`, `17:10`, `17:20`, `17:30`, `17:40`, and `17:50`. That means your last execution of the day actually happens at 5:50 PM. 

If your hard cutoff is 5:00 PM, you have two options:

1. Use `9-16` if your final run should be at 4:50 PM (`*/10 9-16 * * 1-5`).
2. Split the entry into two lines if you want a run at 5:00 PM without the rest of the 5 PM hour:
   ```bash
   */10 9-16 * * 1-5 /usr/local/bin/my-script.sh
   0 17 * * 1-5 /usr/local/bin/my-script.sh
   ```

## Timezones and Overlapping Runs

Two operational gotchas often trip up developers putting this into production:

### 1. Server Time vs. Local Business Hours
Cron executes based on the local system time of your server unless your crontab environment explicitly defines `CRON_TZ`. If your AWS EC2 instance or Ubuntu VPS defaults to UTC, running `9-17` means 9:00 AM to 5:50 PM UTC. For a business operating in US Eastern Time (UTC-5), your job will execute between 4:00 AM and 12:50 PM local time. Run `date` in your terminal to verify system timezone settings before deploying.

### 2. Long-Running Processes Stacking Up
If your script queries a slow database or hits a rate-limited external API, a single execution might take longer than 10 minutes. Cron does not check if a previous instance is still running—it will spawn a new process regardless, which can crash your system under heavy load.

Wrap your crontab command with `flock` to enforce single-instance execution:
```bash
*/10 9-17 * * 1-5 /usr/bin/flock -n /tmp/lead_sync.lock /usr/bin/python3 /app/sync_leads.py
```

## Real-World Use Cases

### 1. Inbound Lead Synchronization
Sales reps need fresh data when working inbound calls. Setting up a Python worker to pull new signups from your CRM (like HubSpot or Salesforce) into your internal database every 10 minutes keeps reps updated in near-real-time throughout their shift.

### 2. Processing B2B Payment Queues
Financial clearinghouses and wire services often operate strictly during banking hours. Running a payment reconciliation script every 10 minutes during the workday ensures customer transactions clear quickly, while pausing jobs overnight when clearing networks are offline.

### 3. Monitoring Internal Office Services
Instead of running continuous checks 24/7, running a health check against internal office hardware (like local build runners or staging servers) every 10 minutes during work hours saves log storage. If you only need broad updates throughout the day, running a task <a href="/cron/every-hour">every hour</a> might be enough, but 10-minute intervals strike a balance for active monitoring.
