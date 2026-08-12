import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const OUTPUT_DIR = 'seo-weekly-content';
const REQUESTED_KEYWORDS = 4;

if (!API_KEY) {
  console.error('GEMINI_API_KEY secret is not set.');
  process.exit(1);
}

async function existingSlugs() {
  const slugs = new Set();
  try {
    const text = await readFile('src/lib/patterns.ts', 'utf8');
    const re = /slug:\s*'([^']+)'/g;
    let m;
    while ((m = re.exec(text)) !== null) slugs.add(m[1]);
  } catch {}
  return slugs;
}

async function collectionSlugs(dir) {
  const slugs = new Set();
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const e of entries) {
      if (!e.isDirectory()) continue;
      const files = await readdir(path.join(dir, e.name), { withFileTypes: true });
      for (const f of files) {
        if (f.isFile() && f.name.endsWith('.md')) {
          slugs.add(f.name.replace(/\.md$/, '').replace(/^\d+_/, ''));
        }
      }
    }
  } catch {}
  return slugs;
}

const taken = new Set([...(await existingSlugs()), ...(await collectionSlugs(OUTPUT_DIR))]);
const takenList = taken.size ? Array.from(taken).map((s) => `/cron/${s}`).join('\n') : '(none)';

const researchPrompt = `
You are an SEO content researcher for a cron expression generator website (crontool.salarypitcher.com). The site already has dedicated pages for these patterns:

${takenList}

Your job: propose ${REQUESTED_KEYWORDS} NEW, low-competition, long-tail cron keywords that are NOT covered by the existing pages. Focus on developer/sysadmin search queries about specific cron schedules (frequency + time-of-day + day combinations). Avoid generic head terms like "cron generator".

For each candidate, there must be a VALID 5-field cron expression. Validate carefully:
- minute: 0-59, hour: 0-23, day of month: 1-31, month: 1-12, day of week: 0-7 (0 and 7 are Sunday).
- Field order is: minute hour day-of-month month day-of-week.
- \`*\` = every, \`*/n\` = every n units, \`a-b\` = range, \`a,b\` = list, \`a-b/n\` = range with step.
- Example valid entries: \`0 3 * * *\`, \`*/10 9-17 * * 1-5\`, \`0 6,18 * * *\`.

Return STRICT JSON only: an array of exactly ${REQUESTED_KEYWORDS} objects, each with these fields:
{
  "keyword": "the exact search phrase, quoted as a user would type it",
  "slug": "kebab-case URL slug (no /cron/ prefix, no extension)",
  "cron": "the valid 5-field cron expression",
  "intent": "one short sentence describing the searcher intent",
  "competition": "low | medium | high",
  "why": "2-3 sentence rationale for why this is low-competition and worth targeting"
}
Do not include anything other than the JSON array.
`;

const briefPrompt = `
You are writing a content brief for a developer-focused technical SEO article for crontool.salarypitcher.com.

Topic: keyword "{keyword}", cron expression \`{cron}\`, target URL /cron/{slug}.

Write a markdown brief (plain markdown, no JSON wrapper, no surrounding fences) with these exact sections:
- # Content Brief: {keyword}
- Target keyword, cron expression, target URL
- Search intent (1 sentence)
- Competition level: {competition}
- Why this keyword (from research: {why})
- Proposed H1
- Meta title (under 60 chars) and meta description (under 160 chars)
- Article outline: an ordered list of 4-6 H2 sections
- Example real-world use cases (2-3 bullets, name real tools like Celery, Sidekiq, systemd timers, cronie, flock)
- Internal links to recommend (use existing site pages where sensible, e.g. /cron/every-hour, /cron/every-5-minutes, /cron/every-day-at-midnight, /guide, /cron/weekdays-only, /cron/first-day-of-month)
- Voice & tone: casual developer explaining to a colleague; short and long sentences mixed; concrete examples; avoid generic marketing filler.

Return ONLY the markdown brief.
`;

const articlePrompt = `
You are writing a technical SEO article for crontool.salarypitcher.com. Audience: developers and sysadmins.

Write an article targeting keyword "{keyword}" using cron expression \`{cron}\`. Target URL: /cron/{slug}.

Requirements:
- Frontmatter EXACTLY like this at the top:
---
title: Cron Expression for {titleKeyword}
cron: {cron}
primary_keyword: {keyword}
---
- Then an H1 (\`# \`) matching the page intent, followed by body.
- Tone: a real developer casually explaining to a colleague. Mix short punchy sentences with longer ones. Use concrete specifics (exact times, real tools, real failure modes). NO phrases like "in today's world", "it's important to note", "unlock", "delve", "seamless", "in conclusion", "game-changer". No salesy filler.
- Content must be technically accurate. Explain all five cron fields for this specific expression, why the values are what they are, and flag any common mistake or footgun associated with it.
- Include 2-3 real use cases with concrete examples.
- Include at least 2 internal links to existing site pages (example anchors: <a href="/cron/every-hour">every hour</a>, <a href="/guide">complete cron guide</a>, <a href="/cron/weekdays-only">weekdays only</a>, <a href="/cron/every-day-at-midnight">every day at midnight</a>). Use ONE internal link to the /guide page.
- Use markdown: \`##\` subsections, bullet lists where natural, inline \`code\` for cron expressions and commands. 500-700 words.
- Return ONLY the markdown article including the frontmatter.
`;

async function callGemini(prompt, label, mimeJson = false) {
  const url = `${BASE_URL}/models/${encodeURIComponent(MODEL)}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  const generationConfig = { temperature: 0.7, maxOutputTokens: 8192 };
  if (mimeJson) generationConfig.responseMimeType = 'application/json';
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Gemini API ${res.status} for ${label}: ${body}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ?? '';
  if (!text) throw new Error(`Empty Gemini response for ${label}`);
  return text;
}

function stripFence(text) {
  return text.replace(/^```[a-z]*\n/i, '').replace(/\n```\s*$/, '').trim();
}

function safeSlug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function validateCron(cron) {
  const fields = cron.split(/\s+/);
  if (fields.length !== 5) return false;
  const limits = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];
  for (let i = 0; i < fields.length; i++) {
    const parts = fields[i].split(',');
    for (const part of parts) {
      const star = part === '*';
      const stepMatch = part.match(/^\*\/(\d+)$/);
      const rangeMatch = part.match(/^(\d+)(?:-(\d+))?(?:\/(\d+))?$/);
      const [lo, hi] = limits[i];
      if (star) continue;
      if (stepMatch) {
        if (Number(stepMatch[1]) < 1 || Number(stepMatch[1]) > hi - lo + 1) return false;
        continue;
      }
      if (!rangeMatch) return false;
      const s = Number(rangeMatch[1]);
      const e = rangeMatch[2] ? Number(rangeMatch[2]) : s;
      const step = rangeMatch[3] ? Number(rangeMatch[3]) : 1;
      if (s < lo || e > hi || s > e || step < 1) return false;
    }
  }
  return true;
}

try {
  console.log(`Researching ${REQUESTED_KEYWORDS} new cron keywords...`);
  console.log(`Gemini model: ${MODEL}, endpoint: ${BASE_URL}/models/${MODEL}`);
  const researchRaw = await callGemini(researchPrompt, 'keyword research', true);
  const researchJson = stripFence(researchRaw);
  let candidates;
  try {
    candidates = JSON.parse(researchJson);
  } catch (err) {
    console.error('Gemini did not return valid JSON for keyword research:');
    console.error(researchJson.slice(0, 2000));
    console.error(err.message);
    process.exit(1);
  }

  const valid = candidates
    .map((c) => ({
      ...c,
      slug: safeSlug(c.slug || c.keyword),
      cron: String(c.cron || '').trim(),
    }))
    .filter((c) => c.keyword && c.cron && validateCron(c.cron) && !taken.has(c.slug));

  console.log(`Candidates after validation: ${valid.map((c) => c.slug).join(', ') || 'none'}`);
  if (!valid.length) {
    console.log('No new valid, low-competition keywords found this week. Nothing to generate.');
    process.exit(0);
  }

  const date = new Date().toISOString().slice(0, 10);
  const base = path.join(OUTPUT_DIR, date);
  const briefsDir = path.join(base, '01_content_briefs');
  const articlesDir = path.join(base, '02_articles');
  const researchDir = path.join(base, '00_research');
  await mkdir(briefsDir, { recursive: true });
  await mkdir(articlesDir, { recursive: true });
  await mkdir(researchDir, { recursive: true });

  let researchDoc = `# Weekly Keyword Research — ${date}\n\n`;
  researchDoc += `| # | Keyword | Cron expression | Slug | Competition | Intent |\n|---|---------|-----------------|------|-------------|--------|\n`;
  valid.forEach((c, i) => {
    researchDoc += `| ${i + 1} | "${c.keyword}" | \`${c.cron}\` | /cron/${c.slug} | ${c.competition || 'low'} | ${c.intent || ''} |\n`;
  });
  researchDoc += `\n## Rationale\n\n`;
  valid.forEach((c, i) => {
    researchDoc += `### ${i + 1}. ${c.keyword}\n- **Why:** ${c.why || ''}\n- **Cron:** \`${c.cron}\`\n\n`;
  });
  await writeFile(path.join(researchDir, 'keyword_research.md'), researchDoc, 'utf8');
  console.log(`Wrote ${path.join(researchDir, 'keyword_research.md')}`);

  for (const [i, c] of valid.entries()) {
    const num = String(i + 1).padStart(2, '0');

    console.log(`Writing brief + article for: ${c.keyword}`);
    try {
      const briefRaw = await callGemini(
        briefPrompt
          .replaceAll('{keyword}', c.keyword)
          .replaceAll('{cron}', c.cron)
          .replaceAll('{slug}', c.slug)
          .replaceAll('{competition}', c.competition)
          .replaceAll('{why}', c.why),
        `brief ${c.slug}`,
      );
      const briefText = stripFence(briefRaw);
      await writeFile(path.join(briefsDir, `${num}_${c.slug}.md`), briefText + '\n', 'utf8');

      const articleRaw = await callGemini(
        articlePrompt
          .replaceAll('{keyword}', c.keyword)
          .replaceAll('{cron}', c.cron)
          .replaceAll('{slug}', c.slug)
          .replaceAll('{titleKeyword}', c.keyword.replace(/^(cron (expression|job))\s+/i, '')),
        `article ${c.slug}`,
      );
      const articleText = stripFence(articleRaw);
      await writeFile(path.join(articlesDir, `${num}_${c.slug}.md`), articleText + '\n', 'utf8');

      console.log(`  -> ${num}_${c.slug}.md (brief + article)`);
    } catch (err) {
      console.error(`  ERROR for ${c.slug}: ${err.message}`);
    }
  }

  console.log(`\nDone. Generated ${valid.length} new content items in ${base}.`);
  console.log('Nothing is deployed to the live site. Review the PR on GitHub before merging.');
} catch (err) {
  console.error('\nGenerating SEO content FAILED:');
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
}