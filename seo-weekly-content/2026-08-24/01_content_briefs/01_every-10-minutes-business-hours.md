# Content Brief: cron every 10 minutes business hours

**Target Keyword:** cron every 10 minutes business hours  
**Cron Expression:** `*/10 9-17 * * 1-5`  
**Target URL:** `/cron/every-10-minutes-business-hours`  

**Search Intent:** Developers looking for a specific cron expression to schedule recurring jobs every 10 minutes strictly during working hours (Monday to Friday, 9 AM to 5 PM) and understand how each field works.

**Competition Level:** Low  

**Why This Keyword:** Developers setting up API syncs or monitoring jobs frequently search for business-hour restrictions rather than 24/7 intervals. Specific combination queries have minimal dedicated landing page competition while maintaining high user intent.

**Proposed H1:** Cron Expression Every 10 Minutes Business Hours: `*/10 9-17 * * 1-5`

**Meta Title:** Cron Every 10 Mins Business Hours: `*/10 9-17 * * 1-5`  
**Meta Description:** How to run a cron job every 10 minutes during business hours (9 AM - 5 PM, Mon-Fri). Complete syntax breakdown, timezone caveats, and code examples.

## Article Outline

1. ## Syntax Breakdown: How `*/10 9-17 * * 1-5` Works
2. ## Understanding Timezone Gotchas and Server Clocks
3. ## Preventing Overlapping Executions with `flock` and `cronie`
4. ## Non-Cron Alternatives: Systemd Timers, Celery, and Sidekiq
5. ## How to Test and Verify Your Cron Expression

## Example Real-World Use Cases

* **Third-Party API Polling:** Running a background task via **Celery** or **Sidekiq** to pull new sales leads from a CRM every 10 minutes between 9 AM and 5 PM, preventing unnecessary API quota consumption overnight and on weekends.
* **Office Equipment & Dashboard Monitoring:** Executing a lightweight health-check script using system cron (**cronie**) wrapped in **flock** to ensure internal office dashboards update every 10 minutes during working hours without triggering multiple concurrent runs if a request hangs.
* **Batch Notification Dispatching:** Triggering a **systemd timer** to send queued business-hour notifications or webhooks every 10 minutes from Monday through Friday.

## Internal Links to Recommend

* `/cron/every-5-minutes` – For developers who need higher frequency polling during peak hours.
* `/cron/every-hour` – For lower frequency business tasks.
* `/cron/weekdays-only` – For understanding day-of-week constraints in cron syntax.
* `/guide` – Link to the main cron syntax guide for deep dives into special characters like `/` and `-`.
* `/cron/every-day-at-midnight` – For setting up nightly aggregation or cleanup jobs after business hours close.

## Voice & Tone

Casual developer explaining to a colleague; short and long sentences mixed; concrete examples; avoid generic marketing filler. Write directly for engineers setting up server schedules, focusing on edge cases, syntax specifics, and production reliability.
