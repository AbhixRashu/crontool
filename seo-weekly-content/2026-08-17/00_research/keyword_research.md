# Weekly Keyword Research — 2026-08-17

| # | Keyword | Cron expression | Slug | Competition | Intent |
|---|---------|-----------------|------|-------------|--------|
| 1 | "cron schedule every 10 minutes during business hours" | `*/10 9-17 * * 1-5` | /cron/every-10-minutes-during-business-hours | low | Developers looking to run a background job frequently during work hours on weekdays. |
| 2 | "cron expression twice a day at 6am and 6pm" | `0 6,18 * * *` | /cron/twice-a-day-at-6am-and-6pm | low | Sysadmins wanting to run routine maintenance or backups twice daily at standard 12-hour shifts. |
| 3 | "cron every friday at 5pm" | `0 17 * * 5` | /cron/every-friday-at-5pm | low | Engineers scheduling end-of-week cleanup tasks, reports, or automated notifications before the weekend. |
| 4 | "cron schedule first day of every quarter at midnight" | `0 0 1 1,4,7,10 *` | /cron/first-day-of-every-quarter-at-midnight | low | Data engineers and accountants scheduling quarterly financial rollups, billing, or database archival. |

## Rationale

### 1. cron schedule every 10 minutes during business hours
- **Why:** Specific time-bound workplace queries capture high-intent users setting up API polling or sync jobs. Standard generators cover 'every 10 minutes', but rarely capture the combined business-hours constraints.
- **Cron:** `*/10 9-17 * * 1-5`

### 2. cron expression twice a day at 6am and 6pm
- **Why:** This targets a very common real-world scheduling scenario that relies on comma-separated values in the hour field. High conversion potential because developers frequently copy-paste this exact dual-hour syntax.
- **Cron:** `0 6,18 * * *`

### 3. cron every friday at 5pm
- **Why:** While 'every Friday' is a standard query, adding a specific time like 5pm (17:00) makes it long-tail and less competitive. It targets explicit developer deployment or reporting workflows.
- **Cron:** `0 17 * * 5`

### 4. cron schedule first day of every quarter at midnight
- **Why:** Quarterly syntax using 5-field cron requires listing explicit months (1,4,7,10), which trips up many developers. High technical intent and low search competition make this an ideal landing page keyword.
- **Cron:** `0 0 1 1,4,7,10 *`

