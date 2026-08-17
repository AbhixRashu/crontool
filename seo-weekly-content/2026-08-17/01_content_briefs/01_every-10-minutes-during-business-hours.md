# Content Brief: cron schedule every 10 minutes during business hours

- **Target Keyword:** cron schedule every 10 minutes during business hours
- **Cron Expression:** `*/10 9-17 * * 1-5`
- **Target URL:** `/cron/every-10-minutes-during-business-hours`

## Search Intent
A developer or system administrator needs the exact cron expression syntax and configuration rules to execute a job every 10 minutes exclusively during office hours (9 AM to 5 PM, Monday through Friday).

## Competition Level
low

## Why This Keyword
Specific time-bound workplace queries capture high-intent users setting up API polling or sync jobs. Standard generators cover 'every 10 minutes', but rarely capture the combined business-hours constraints.

## Proposed H1
Cron Schedule Every 10 Minutes During Business Hours (`*/10 9-17 * * 1-5`)

## Meta Data
- **Meta Title:** Cron Every 10 Mins Business Hours: */10 9-17 * * 1-5 (50 chars)
- **Meta Description:** Configure a cron job to run every 10 minutes during business hours (9-5, Mon-Fri) with */10 9-17 * * 1-5. Includes timezone tips & code examples. (151 chars)

## Article Outline
1. ## Anatomy of `*/10 9-17 * * 1-5`
2. ## Understanding Hour Ranges and Step Values
3. ## Timezone Pitfalls: Server UTC vs. Local Office Hours
4. ## Real-World Implementation Examples
5. ## Preventing Job Overlaps with Overlapped Executions

## Example Real-World Use Cases
- Polling external CRM/ERP APIs for updates during active work hours using **Celery** or **Sidekiq** periodic tasks.
- Syncing database records or clearing staging caches via **cronie** using **flock** to ensure long-running scripts don't overlap.
- Triggering shift-based telemetry checks or status monitors via **systemd timers** without wasting server load on weekends or nights.

## Internal Links to Recommend
- `/cron/every-5-minutes` (Comparison for higher-frequency polling)
- `/cron/every-hour` (Alternative for lighter workload requirements)
- `/cron/weekdays-only` (Deep dive into the `1-5` day-of-week syntax)
- `/guide` (Complete reference guide for cron syntax and edge cases)

## Voice & Tone
Casual developer explaining to a colleague. Mix short, direct sentences with detailed technical explanations. Focus on practical edge cases—like UTC shifts and task locking—and provide concrete CLI snippets while avoiding generic marketing filler.
