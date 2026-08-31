---
title: Cron Expression for cron every weekday at 9am
cron: 0 9 * * 1-5
primary_keyword: cron every weekday at 9am
---

# Cron Expression for Cron Every Weekday at 9am

If you need to trigger a task every Monday through Friday right when the workday kicks off, the exact expression you need is:

`0 9 * * 1-5`

It runs at 09:00 sharp, five days a week, and stays quiet on the weekend. Here is how the syntax breaks down field by field, how to wire it up in production, and the footguns that usually break it.

## Breaking Down `0 9 * * 1-5`

Standard Vixie cron uses five positional fields separated by spaces. If you need a refresher on how cron handles time ranges or step values, check out our <a href="/guide">complete cron guide</a>.

Here is what each field in `0 9 * * 1-5` actually does:

* **Minute (`0`)**: Targets the exact 0th minute of the hour. If you accidentally put `*` here, your command will execute 60 times between 9:00 AM and 9:59 AM.
* **Hour (`9`)**: Uses 24-hour time. `9` means 9:00 AM. If you wanted 9:00 PM, you would use `21`.
* **Day of Month (`*`)**: The wildcard tells cron to run regardless of the date. It will execute on the 1st, 15th, or 31st.
* **Month (`*`)**: Runs every month from January (1) through December (12).
* **Day of Week (`1-5`)**: Specifies Monday (`1`) through Friday (`5`). Saturday (`6`) and Sunday (`0` or `7`) are ignored.

If you ever need a schedule that runs continuously throughout the work week rather than just once a day, check out our page on <a href="/cron/weekdays-only">weekdays only</a> schedules.

## Real-World Use Cases

### 1. Daily Slack Standup Reminders
Engineering teams often post automated standup prompts right at the start of the core business day.

```bash
0 9 * * 1-5 /usr/bin/python3 /opt/scripts/slack_standup_bot.py >> /var/log/standup.log 2>&1
```

### 2. Warming Application Caches
If your web application experiences an traffic spike when corporate users log on at 9 AM, you can pre-warm Redis or Memcached so cold queries don't overload your primary database.

```bash
0 9 * * 1-5 /usr/local/bin/warm_redis_cache.sh
```

### 3. Business-Hours ETL Processing
Finance teams frequently need current ledger data parsed and moved into warehouses like Snowflake or BigQuery before morning meetings start.

```bash
0 9 * * 1-5 node /app/dist/jobs/import_daily_ledger.js
```

## Common Pitfalls and Footguns

### The Timezone Mismatch
This is the single most common cause of "my cron job didn't run" complaints. By default, cron runs on the system's local time zone. Cloud instances on AWS EC2 or DigitalOcean are almost always configured to UTC.

If your server runs UTC and your office is in New York (UTC-5), `0 9 * * 1-5` will execute at 4:00 AM EST. To fix this, set the `TZ` variable at the top of your crontab:

```bash
TZ=America/New_York
0 9 * * 1-5 /usr/local/bin/morning_job.sh
```

### Stripped PATH Environment Variables
Cron does not load your interactive shell profile (`.bashrc` or `.zshrc`). Its default `PATH` is usually limited to `/usr/bin:/bin`. 

If your script relies on custom binaries in `/usr/local/bin`, `~/.nvm`, or a Python virtualenv, the job will fail silently with a `command not found` error. Always write out full binary paths inside your crontab commands.

### Missing Error Redirection
If your job throws an unhandled exception at 9:00 AM, cron will attempt to send an email via local `sendmail`. Because few modern production servers run configured MTAs, that failure message vanishes. Always append `>> /path/to/logfile.log 2>&1` to capture standard output and standard error.
