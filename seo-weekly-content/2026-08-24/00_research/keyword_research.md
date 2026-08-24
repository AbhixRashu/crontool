# Weekly Keyword Research — 2026-08-24

| # | Keyword | Cron expression | Slug | Competition | Intent |
|---|---------|-----------------|------|-------------|--------|
| 1 | "cron every 10 minutes business hours" | `*/10 9-17 * * 1-5` | /cron/every-10-minutes-business-hours | low | The user wants a cron expression to run a task every 10 minutes strictly during working hours (9 AM - 5 PM) on weekdays. |
| 2 | "cron twice a day 6am 6pm" | `0 6,18 * * *` | /cron/twice-a-day-6am-6pm | low | The user needs a cron schedule to execute a job twice daily at 6:00 AM and 6:00 PM. |
| 3 | "cron every 2 hours" | `0 */2 * * *` | /cron/every-2-hours | low | The user wants a cron expression to run a task at the top of the hour every two hours. |
| 4 | "cron 1st and 15th of month" | `0 0 1,15 * *` | /cron/1st-and-15th-of-every-month | low | The user is looking for a cron syntax to run a bi-monthly process on the 1st and 15th days of every month at midnight. |

## Rationale

### 1. cron every 10 minutes business hours
- **Why:** Developers setting up API syncs or monitoring jobs frequently search for business-hour restrictions rather than 24/7 intervals. Specific combination queries have minimal dedicated landing page competition while maintaining high user intent.
- **Cron:** `*/10 9-17 * * 1-5`

### 2. cron twice a day 6am 6pm
- **Why:** Twice-daily database backups and daily summary reports are extremely common DevOps requirements. Generic generators require manual tweaking, so a dedicated page providing this exact pattern easily captures long-tail search traffic.
- **Cron:** `0 6,18 * * *`

### 3. cron every 2 hours
- **Why:** While 'every hour' is a common query, developers often look for multi-hour step intervals (every 2, 4, or 6 hours) to balance server load. Targeting 'every 2 hours' bridges the gap between hourly and daily schedules.
- **Cron:** `0 */2 * * *`

### 4. cron 1st and 15th of month
- **Why:** Semi-monthly administrative workflows like payroll or twice-a-month reporting rely on explicit day list matching. Dedicated pages for multi-day month combinations rank quickly because competing sites rarely build targeted pages for bi-monthly schedules.
- **Cron:** `0 0 1,15 * *`

