---
title: Cron Expression for cron twice a day at 6am and 6pm
cron: 0 6,18 * * *
primary_keyword: cron twice a day at 6am and 6pm
---

# Cron Expression for Twice a Day at 6 AM and 6 PM

When you need a scheduled task to run right before the workday starts and right after it ends, setting up a cron job for 6 AM and 6 PM is standard practice. 

The cron expression for **cron twice a day at 6am and 6pm** is:

`0 6,18 * * *`

Here is a quick look at how the syntax works, where people usually trip up, and how to configure it on your server without breaking production.

## Breaking Down `0 6,18 * * *`

Standard cron uses five fields separated by spaces. Here is how each field translates for this specific schedule:

* **Minute (`0`)**: Sets the execution to the start of the hour (minute 0).
* **Hour (`6,18`)**: Uses a comma-separated list for 6 AM (`6`) and 6 PM (`18`) in 24-hour military format.
* **Day of Month (`*`)**: Runs on every day of the month.
* **Month (`*`)**: Runs across all 12 months.
* **Day of Week (`*`)**: Runs every day from Sunday through Saturday.

If you are new to syntax quirks like lists, ranges, or step values, read our <a href="/guide">complete cron guide</a> for a full refresher.

## Common Pitfalls and Footguns

While the syntax looks simple enough, a few real-world issues can mess up your execution timing.

### 1. 12-Hour vs. 24-Hour Time
Cron syntax strictly uses 24-hour time notation (0 to 23). A very common typo is writing `0 6,6 * * *` or `0 6,12 * * *`. 
* Writing `6,6` means the job executes only at 6 AM.
* Writing `6,12` executes the job at 6 AM and 12 PM (noon).
* To hit 6 PM, you must use `18`.

### 2. Timezone Mismatches
Cron runs on your system's clock. If your EC2 instance or Kubernetes pod runs on UTC (which most server builds do by default), `0 6,18 * * *` will run at 06:00 UTC and 18:00 UTC. 

If you are sitting in New York (EST/EDT), that means your script actually runs at 1:00 AM and 1:00 PM EST. Always check your server time by running `date` in your terminal before scheduling time-sensitive scripts.

### 3. Long-Running Script Overlaps
Twelve hours between execution windows feels like plenty of time. But if a database lock or an external API hang stalls your 6 AM run, the 6 PM invocation might spawn while the original process is still stuck. 

To keep duplicate jobs from stacking up, wrap your command with `flock`:

```bash
0 6,18 * * * flock -n /tmp/my_job.lock /usr/local/bin/sync-data.sh
```

If the previous process is still running, `flock` exits immediately instead of running a second concurrent copy.

## Real-World Use Cases

### ETL Ingestion and Reporting Caches
Analytics teams often pull production data twice daily. A 6 AM run populates fresh dashboards right before management logs on. A 6 PM run catches all transactions processed during normal business hours.

```bash
0 6,18 * * * python3 /app/scripts/refresh_analytics_cache.py >> /var/log/etl.log 2>&1
```

### Off-Peak Database Backups
If running hourly backups creates unnecessary I/O overhead on your database disk, twice-a-day differential backups hit a good middle ground. If you prefer running backups once a night instead, check our guide on <a href="/cron/every-day-at-midnight">every day at midnight</a>.

### Cache Warming
If you clear server caches during maintenance windows, warming up heavy page routes at 6 AM and 6 PM ensures your users do not suffer hitches during morning and evening traffic spikes.

```bash
0 6,18 * * * /usr/bin/curl -s https://example.com/api/warm-cache > /dev/null
```

## How to Install the Cron Job

Open your user crontab editor:

```bash
crontab -e
```

Add your entry at the bottom of the file:

```text
0 6,18 * * * /path/to/your/script.sh
```

Save and exit the editor. Your system daemon (`cron` or `crond`) will pick up the changes automatically without needing a restart.
