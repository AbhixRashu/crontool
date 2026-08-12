---
title: Cron Expression for cron weekdays at 9am
cron: 0 9 * * 1-5
primary_keyword: cron weekdays at 9am
---

# Cron Expression for Weekdays at 9 AM (`0 9 * * 1-5`)

If you need a job to run every weekday morning at 9:00 AM, the exact cron expression you need is:

`0 9 * * 1-5`

It runs Monday through Friday at 09:00 sharp. It skips Saturday and Sunday entirely.

Here is how those five fields break down so you do not have to guess what each position means.

## How the expression works

Standard cron uses five fields separated by spaces:

```text
* * * * *
│ │ │ │ │
│ │ │ │ └─ Day of week (0 - 6 or 1 - 7)
│ │ │ └─── Month (1 - 12)
│ │ └───── Day of month (1 - 31)
│ └─────── Hour (0 - 23)
└───────── Minute (0 - 59)
```

Plugging in `0 9 * * 1-5` gives us:

*   **Minute (`0`)**: Fires at minute 0 of the hour. If you put `*` here instead, your command would run every single minute between 9:00 AM and 9:59 AM. Always specify `0` if you want a single execution at 9:00.
*   **Hour (`9`)**: Uses 24-hour notation. `9` means 9:00 AM. If you wanted 9:00 PM, you would use `21`.
*   **Day of Month (`*`)**: Matches every single day of the month.
*   **Month (`*`)**: Matches every month from January through December.
*   **Day of Week (`1-5`)**: Specifies a range from 1 to 5. In standard cron syntax, `1` is Monday, `2` is Tuesday, `3` is Wednesday, `4` is Thursday, and `5` is Friday.

Some cron implementations accept `MON-FRI` instead of `1-5`. That works in modern Vixie cron, systemd timers, and AWS EventBridge, but `1-5` is universally portable across legacy Linux distros and BSD systems. If you want to check syntax rules across different systems, check out our <a href="/guide">complete cron guide</a>.

## Common pitfalls to avoid

Getting the cron string right is only half the battle. Here are a few real-world traps that break this setup in production:

### 1. Server time zone mismatches
The most common mistake with `0 9 * * 1-5` is assuming the server runs on your local time zone. Most cloud servers on AWS, DigitalOcean, or GCP default to UTC. 

If your server is set to UTC and you live in US Eastern Time (UTC-5), `0 9 * * 1-5` will fire at 4:00 AM local time instead of 9:00 AM. Check your server clock with `date` in your terminal. If you need it running at 9 AM EST, set the server timezone or offset the hour field in your crontab (e.g., `0 14 * * 1-5` for 9 AM EST during standard time).

### 2. The Sunday index confusion
In standard cron, Sunday can be represented by `0` or `7`. Monday is always `1`. Using `1-5` explicitly isolates Monday through Friday. If you accidentally write `0-5`, your job will run on Sunday morning too. Stick strictly to `1-5` for business days. For broader schedule variations, check out our page on <a href="/cron/weekdays-only">weekdays only</a> execution.

### 3. Cron environment strip-down
Cron executes commands in a bare-bones environment. It does not load your shell profile (`.bashrc` or `.zshrc`). If your script relies on binaries in `/usr/local/bin` or specific environment variables set in your user session, cron will fail silently. Always use absolute paths inside your crontab entry:

```bash
0 9 * * 1-5 /usr/bin/python3 /home/deploy/scripts/morning_digest.py >> /var/log/cron_digest.log 2>&1
```

## Real-world use cases

### Morning standup reminders
Trigger a script at 9:00 AM every weekday to hit a Slack or Teams webhook. This gives your team a daily prompt to fill out standup notes before the morning sync.

```bash
0 9 * * 1-5 /usr/bin/curl -X POST -H 'Content-type: application/json' --data '{"text":"Good morning! Post your standup updates."}' https://hooks.slack.com/services/XXX/YYY/ZZZ
```

### Pre-warming application caches
If your web app sees a spike in user traffic when internal staff log in at 9:00 AM, run a cache-warming worker at 9:00 AM sharp to prime Redis with common dashboard query results.

### Generating business intelligence reports
Run end-of-previous-day settlement scripts or morning database aggregation before office staff log in. A cron entry firing at 9 AM Monday through Friday guarantees fresh metrics are ready when people sit down to work.
