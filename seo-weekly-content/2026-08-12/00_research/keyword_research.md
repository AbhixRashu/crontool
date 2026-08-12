# Weekly Keyword Research — 2026-08-12

| # | Keyword | Cron expression | Slug | Competition | Intent |
|---|---------|-----------------|------|-------------|--------|
| 1 | "cron every 10 minutes" | `*/10 * * * *` | /cron/every-10-minutes | low | Searcher needs a cron schedule syntax to execute a script continuously every 10 minutes. |
| 2 | "cron weekdays at 9am" | `0 9 * * 1-5` | /cron/weekdays-at-9am | low | Searcher wants a cron schedule to run a batch job at 9:00 AM from Monday through Friday. |
| 3 | "cron twice a day at 6am and 6pm" | `0 6,18 * * *` | /cron/twice-a-day-at-6am-and-6pm | low | Searcher needs a cron expression to trigger a task at two specific off-peak hours daily. |
| 4 | "cron every saturday at 2am" | `0 2 * * 6` | /cron/every-saturday-at-2am | low | Searcher wants a cron expression for weekly off-peak system maintenance scheduled early Saturday morning. |

## Rationale

### 1. cron every 10 minutes
- **Why:** While 5 and 15-minute intervals dominate high-volume searches, 10-minute intervals are a common long-tail variant used for API polling and queue processing. Capturing this specific interval captures high-intent developers seeking a direct solution.
- **Cron:** `*/10 * * * *`

### 2. cron weekdays at 9am
- **Why:** Combining day-of-week ranges with specific hours creates a low-competition long-tail query. Developers building automated business notifications or morning report generators search for this exact phrase.
- **Cron:** `0 9 * * 1-5`

### 3. cron twice a day at 6am and 6pm
- **Why:** Specific multi-hour queries have low keyword difficulty because broad tools categorize them under generic terms. Targeting explicit time combinations captures users with exact copy-paste requirements for database syncs.
- **Cron:** `0 6,18 * * *`

### 4. cron every saturday at 2am
- **Why:** 2 AM on weekends is a standard maintenance window for sysadmins, making this a frequent natural-language search query. It targets specific production setup queries that generic day-only pages fail to rank for.
- **Cron:** `0 2 * * 6`

