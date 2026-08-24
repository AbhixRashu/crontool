# Content Brief: cron 1st and 15th of month

- **Target keyword:** cron 1st and 15th of month
- **Cron expression:** `0 0 1,15 * *`
- **Target URL:** `/cron/1st-and-15th-of-every-month`

## Search Intent
Developers and system administrators are searching for the exact cron syntax to execute a task specifically on the 1st and 15th days of every month at midnight, alongside clear examples for modern job schedulers.

## Competition Level
low

## Why This Keyword
Semi-monthly administrative workflows like payroll or twice-a-month reporting rely on explicit day list matching. Dedicated pages for multi-day month combinations rank quickly because competing sites rarely build targeted pages for bi-monthly schedules.

## Proposed H1
How to Run Cron Jobs on the 1st and 15th of Every Month (`0 0 1,15 * *`)

## Meta Title & Description
- **Meta title:** Cron 1st and 15th of Month Syntax: 0 0 1,15 * * (46 chars)
- **Meta description:** Learn how to schedule cron jobs on the 1st and 15th of every month at midnight using 0 0 1,15 * *. Includes examples for Celery, systemd, and cronie. (154 chars)

## Article Outline
1. ## Anatomy of the `0 0 1,15 * *` Cron Schedule
2. ## How Day-of-Month Comma Lists Work in Cron
3. ## Real-World Implementation Examples
4. ## Avoiding Overlaps and Stale Tasks with `flock`
5. ## Timezone Gotchas in Semi-Monthly Schedules

## Example Real-World Use Cases
- **Payroll & Invoicing:** Triggering bi-monthly payout runs or invoice generation tasks in Python backend services using Celery Beat or Ruby apps running Sidekiq.
- **Log Archival & Snapshot Backups:** Executing semi-monthly system state backups and log pruning using standard Linux `cronie` daemon wrapped with `flock` to avoid overlapping runs.
- **Database Maintenance:** Running heavy index optimization scripts on the 1st and 15th at midnight using `systemd` timers or native crontab jobs during minimal traffic windows.

## Internal Links to Recommend
- `/cron/first-day-of-month` (Compare single first-of-month runs with bi-monthly schedules)
- `/cron/every-day-at-midnight` (Reference for midnight execution syntax `0 0`)
- `/cron/weekdays-only` (Contrast day-of-month matching with day-of-week logic)
- `/cron/every-hour` (Reference for frequency syntax)
- `/guide` (Comprehensive cron syntax and troubleshooting reference)

## Voice & Tone
Casual developer explaining to a colleague; short and long sentences mixed; concrete examples; avoid generic marketing filler.
