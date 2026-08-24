---
title: Cron Expression for cron 1st and 15th of month
cron: 0 0 1,15 * *
primary_keyword: cron 1st and 15th of month
---

# How to Schedule a Cron Job on the 1st and 15th of the Month

Need to trigger a task twice a month on specific calendar dates? The cron expression you want is `0 0 1,15 * *`.

This string tells system cron to execute your script at midnight (00:00) on the 1st and 15th days of every month, regardless of what day of the week those dates fall on.

## Breaking Down `0 0 1,15 * *`

Standard system cron uses five fields separated by spaces. Here is how this specific string breaks down:

- **Minute (`0`)**: Runs at minute 0.
- **Hour (`0`)**: Runs at hour 0 (midnight in 24-hour time).
- **Day of Month (`1,15`)**: Runs on the 1st and 15th days of the month.
- **Month (`*`)**: Runs every month (1 through 12).
- **Day of Week (`*`)**: Runs on any day of the week (Sunday through Saturday).

The key here is the comma-separated list `1,15` in the third field. Instead of running <a href="/cron/every-day-at-midnight">every day at midnight</a> (`0 0 * * *`), the list forces cron to evaluate the trigger only on those two explicit calendar days.

## Real-World Use Cases

### 1. Semi-Monthly Payroll Batching
If your finance workflow processes payroll semi-monthly (typically the 1st and 15th), you need automated scripts to freeze timecard submissions or aggregate billing hours right before calculations happen.

```bash
0 0 1,15 * * /usr/bin/node /opt/services/payroll/stage_payouts.js >> /var/log/payroll.log 2>&1
```

### 2. Mid-Month Billing & Usage Reconciliation
SaaS backends with usage-based billing frequently evaluate accounts on the 15th to trigger mid-cycle warnings for teams near their quotas, followed by full invoice rollups on the 1st.

### 3. Bi-Monthly Database Vacuuming
Heavy database maintenance commands—like PostgreSQL `VACUUM FULL` or optimizing fragmented InnoDB tables—take heavy locks and disk I/O. If running <a href="/cron/every-hour">every hour</a> or even weekly creates unnecessary strain, running maintenance twice a month keeps disk bloat down with minimal operational friction.

## Footguns and Common Pitfalls

### The Day-of-Week `OR` Trap
This is the classic cron landmine. In standard Vixie cron, if you specify *both* the day of month field and the day of week field (anything other than `*`), cron treats them as an **OR** condition, not an **AND** condition.

For example, if you set `0 0 1,15 * 1`, you might think you are scheduling a run for "the 1st and 15th *only if* it lands on a Monday." In reality, cron executes on the 1st, the 15th, **AND** every Monday of the month. If you need conditional combined logic, read our <a href="/guide">complete cron guide</a> or check the current weekday directly inside your shell wrapper script.

### Server Timezones
`0 0` executes at midnight on whatever local timezone the host operating system uses. If your AWS instance runs on UTC but your office is in US Eastern Time, a job scheduled for midnight on the 1st runs at 7:00 PM or 8:00 PM on the last day of the previous month.

Set the timezone at the top of your crontab if your cron daemon supports it:

```bash
CRON_TZ=America/New_York
0 0 1,15 * * /usr/local/bin/python3 /app/run_reports.py
```

### Overlapping Execution
If a job on the 1st hangs due to a stalled database connection or third-party API timeout, cron will still fire the next scheduled execution on the 15th. Use a non-blocking lock file via `flock` so overlapping instances exit immediately rather than compounding system load:

```bash
0 0 1,15 * * flock -n /tmp/payroll_job.lock /app/bin/heavy_job.sh
