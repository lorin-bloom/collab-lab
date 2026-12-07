// Vercel serverless function: writes an original partner launch plan for any two brands.
// Pipeline: voice profiles + calendar -> draft -> review (originality + quality bar) -> revise, up to
// two rounds, until the review passes -> name filter. Returns the plan and a record of how it was made.
// Needs ANTHROPIC_API_KEY. Optional: PLAN_MODEL, PLAN_TEST=1 (cheap Haiku run), PLAN_DAILY_LIMIT, PLAN_PER_IP.
// Cost tiers: PLAN_TEST=1 -> Claude Haiku 5.5 (cents). Default -> Claude Sonnet 5.5, medium effort, one review round.
// PLAN_MODEL=claude-opus-5-5 -> Claude Opus 5.5 at higher effort with two review rounds (most expensive).
// The launch library (api/_data/launches.js) is only used server-side; plans never name its launches.

const fs = require("fs");
const path = require("path");
const Anthropic = require("@anthropic-ai/sdk").default;
const { LAUNCHES, NAMES } = require("./_data/launches");
const { PARTNER_TYPES, QUALITY_BAR, LEVELS } = require("./_data/strategy");
const { findVoice } = require("./_data/voices");
const { momentsNear } = require("./_data/calendar");

const TEST = process.env.PLAN_TEST === "1";
const MODEL = TEST ? "claude-haiku-5-5" : (process.env.PLAN_MODEL || "claude-sonnet-5-5");
const BEST = /opus|fable/.test(MODEL);
const MODEL_NAMES = { "claude-opus-5-5": "Claude Opus 5.5", "claude-haiku-5-5": "Claude Haiku 5.5", "claude-sonnet-5-5": "Claude Sonnet 5.5", "claude-fable-5-2": "Claude Fable 5.2" };
const PRICES = { "claude-opus-5-5": [4, 20], "claude-haiku-5-5": [0.1, 0.5], "claude-sonnet-5-5": [2, 10], "claude-fable-5-2": [8, 40] }; // $ per million tokens
const EFFORT = BEST ? { draft: "high", review: "medium", fix: "low", voice: "low" }
  : TEST ? { draft: "low", review: "low", fix: "low", voice: "low" }
  : { draft: "medium", review: "low", fix: "low", voice: "low" };
const MAX_ROUNDS = BEST ? 2 : 1;
const SEARCHES = BEST ? 5 : TEST ? 2 : 3;
const DAILY_LIMIT = Number(process.env.PLAN_DAILY_LIMIT || 25);
const PER_IP = Number(process.env.PLAN_PER_IP || 4);
const TAGLINE = "Original launch ideas built for these two brands, grounded in what made the best AI partner launches of the last two years work.";
const SIZES = { 1: "Full launch (press, events, paid support)", 2: "Standard launch (blog, social, a live moment, enablement)", 3: "Light launch (a post, a help article, a sales line)" };

let day = "", count = 0;
const perIp = new Map();
let client;

const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);

// ---------- JSON schemas (structured outputs need every property required and no extras) ----------
const S = { type: "string" };
const obj = props => ({ type: "object", properties: props, required: Object.keys(props), additionalProperties: false });
const arr = items => ({ type: "array", items });
const COPY_SET = obj({ voice_note: S, pieces: arr(obj({ asset: S, channel: S, text: S })) });
const PLAN_SCHEMA = obj({
  only_together: obj({ insight: S, reasoning: S }),
  concepts: arr(obj({
    level: { type: "string", enum: LEVELS },
    name: S, one_liner: S, idea: S, format: S,
    day_one_proof: S, demo: S, launch_size: S,
    sequence: arr(obj({ when: S, what: S, who: S })),
    plays_used: arr(S),
    reasoning: S, risk: S
  })),
  fit: obj({ overlap: S, resolution: S, gains_a: S, gains_b: S }),
  recommendation: obj({ level: { type: "string", enum: LEVELS }, reasoning: S }),
  calendar: obj({ timing_note: S, used: arr(obj({ moment: S, how: S })), avoid: arr(obj({ moment: S, why: S })) }),
  copy: obj({ a: COPY_SET, b: COPY_SET, joint: COPY_SET }),
  measures: arr(obj({ metric: S, why: S })),
  facts: arr(obj({ fact: S, source: S }))
});
const CHECK_SCHEMA = obj({
  originality: arr(obj({ level: S, closest_launch: S, overlap: { type: "string", enum: ["none", "partial", "copy"] }, why: S, fix: S })),
  quality: arr(obj({ criterion: S, status: { type: "string", enum: ["pass", "gap"] }, note: S, fix: S })),
  other: arr(obj({ issue: S, fix: S }))
});

// ---------- Claude calls, with usage tracking ----------
function newRun() { return { started: Date.now(), input: 0, output: 0, cacheRead: 0, searches: 0, calls: 0, steps: [] }; }
function track(run, msg, step, t0) {
  const u = msg.usage || {};
  run.input += (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  run.cacheRead += u.cache_read_input_tokens || 0;
  run.output += u.output_tokens || 0;
  run.searches += (u.server_tool_use && u.server_tool_use.web_search_requests) || 0;
  run.calls++;
  run.steps.push({ step, seconds: Math.round((Date.now() - t0) / 1000) });
}
function cost(run) {
  const [pi, po] = PRICES[MODEL] || [0, 0];
  return +(run.input / 1e6 * pi + run.cacheRead / 1e6 * pi * 0.1 + run.output / 1e6 * po + run.searches * 0.01).toFixed(4);
}

async function ask(run, step, { system, user, schema, effort, tools, maxTokens = 32000 }) {
  const t0 = Date.now();
  const messages = [{ role: "user", content: user }];
  for (let i = 0; i < 4; i++) {
    const params = {
      model: MODEL, max_tokens: maxTokens, system, messages,
      output_config: schema ? { effort, format: { type: "json_schema", schema } } : { effort }
    };
    // Server-side refusal fallback where the model supports it (not on Haiku).
    if (!/haiku/.test(MODEL)) { params.betas = ["server-side-fallback-2026-07-01"]; params.fallbacks = "default"; }
    if (tools) params.tools = tools;
    const msg = await client.beta.messages.stream(params).finalMessage();
    track(run, msg, step, t0);
    if (msg.stop_reason === "pause_turn") { messages.push({ role: "assistant", content: msg.content }); continue; }
    if (msg.stop_reason === "refusal") throw new Error(`The model declined the ${step} step.`);
    if (msg.stop_reason === "max_tokens") throw new Error(`The ${step} step ran out of room.`);
    const text = msg.content.filter(b => b.type === "text").map(b => b.text).join("");
    return schema ? JSON.parse(text) : text;
  }
  throw new Error(`The ${step} step did not finish.`);
}

function parseLooseJson(text) {
  const t = String(text || "");
  const fenced = t.match(/```json\s*([\s\S]*?)```/);
  return JSON.parse(fenced ? fenced[1] : t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
}

// ---------- Voice profiles ----------
async function voiceFor(run, name) {
  const known = findVoice(name);
  if (known) { const { aliases, ...v } = known; return { ...v, brand: name, source: "library" }; }
  const searchesBefore = run.searches;
  try {
    const tool = /haiku/.test(MODEL) ? { type: "web_search_20250305", name: "web_search", max_uses: SEARCHES } : { type: "web_search_20260209", name: "web_search", max_uses: SEARCHES };
    const text = await ask(run, `voice: ${name}`, {
      effort: EFFORT.voice, maxTokens: 8000, tools: [tool],
      system: "You build short brand profiles for partner marketers: how a brand sounds, how it describes its products, how it launches, and how it makes money. Base every observation on what you actually read, preferring the brand's own newsroom, blog, changelog, product pages and social posts. Do not guess.",
      user: `Build a brand profile for "${name}". Search its own recent product and partnership announcements, product pages and social posts. The same reading covers every key below, so don't search separately for each.

Reply with only a JSON object in a \`\`\`json block, with these keys:
"tone" (one or two sentences), "sentence_length" (typical length and rhythm), "uses" (6 to 10 words or phrases it uses often), "avoids" (4 to 6 kinds of words or styles it avoids), "structure" (how its launch posts are usually built), "note" (one sentence a copywriter can keep in mind),
"positioning" (how it describes its main products and what makes them different, in its own words, in two sentences),
"launch_pattern" (how it actually launches products and partnerships: formats, channels, who announces, demos, gating, events and when they run, in two sentences),
"business" (how it makes money and what a partnership has to do for it commercially, in one or two sentences),
"facts" (2 to 4 recent, dated facts a partner plan could build on, each as {"fact": "...", "source": "URL you read"}).
If you cannot find enough, say so in "note", keep the profile general, and leave "facts" empty rather than guess.`
    });
    const v = parseLooseJson(text);
    const facts = (Array.isArray(v.facts) ? v.facts : []).filter(f => f && /^https?:\/\//.test(String(f.source || ""))).slice(0, 4).map(f => ({ fact: clean(f.fact, 240), source: clean(f.source, 300) }));
    return { brand: name, tone: clean(v.tone, 400), sentence_length: clean(v.sentence_length, 200), uses: (v.uses || []).slice(0, 10).map(x => clean(x, 60)), avoids: (v.avoids || []).slice(0, 6).map(x => clean(x, 80)), structure: clean(v.structure, 300), note: clean(v.note, 240), positioning: clean(v.positioning, 400), launch_pattern: clean(v.launch_pattern, 400), business: clean(v.business, 300), facts, source: "web", searches: run.searches - searchesBefore };
  } catch (e) {
    console.error("voice", name, e && e.message);
    return { brand: name, tone: "Clear and direct.", sentence_length: "Short to medium.", uses: [], avoids: ["hype", "unmeasurable superlatives"], structure: "", note: "No brand profile could be built, so this copy uses a neutral, plain voice.", positioning: "", launch_pattern: "", business: "", facts: [], source: "fallback" };
  }
}

// ---------- Rules ----------
function readRules() {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "rules.md"), "utf8");
    return raw.replace(/<!--[\s\S]*?-->/g, "").split("\n").filter(l => /^\s*[-*]\s+\S/.test(l)).join("\n").trim();
  } catch (e) { return ""; }
}

// ---------- Name filter ----------
const ALIAS_GROUPS = [
  ["Anthropic", "Claude"], ["OpenAI", "ChatGPT", "GPT"], ["Microsoft", "Azure", "Foundry", "Copilot", "Microsoft 365 Copilot", "Copilot Cowork", "Copilot Studio", "Researcher agent"],
  ["Amazon", "AWS", "Bedrock", "Alexa", "Alexa+"], ["Apple", "Siri", "Apple Intelligence"], ["Mattel", "Barbie"], ["Snowflake", "Snowflake Intelligence"], ["Walmart", "Sparky"], ["Shopify", "Agentic Storefronts"]
];
function bannedNames(a, b) {
  const pair = [a, b].map(s => s.toLowerCase());
  const inPair = term => pair.some(p => p.includes(term.toLowerCase()) || term.toLowerCase().includes(p));
  const allowed = new Set();
  const all = [...new Set([...NAMES, "Anthropic", "Claude", "OpenAI", "ChatGPT", "GPT"])];
  all.forEach(t => { if (inPair(t)) allowed.add(t); });
  ALIAS_GROUPS.forEach(g => { if (g.some(t => allowed.has(t) || inPair(t))) g.forEach(t => allowed.add(t)); });
  return all.filter(t => !allowed.has(t));
}
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const nameRe = (t, flags) => new RegExp(`(^|[^A-Za-z])${reEsc(t)}(?![A-Za-z])`, flags);
// Source URLs are left out of the check: a link to a brand's own page can contain other names in its path.
function findNames(value, banned) { const text = JSON.stringify(value).replace(/https?:\/\/[^\s"]+/g, ""); return banned.filter(t => nameRe(t).test(text)); }
function stripNames(value, names) {
  let text = JSON.stringify(value);
  names.forEach(t => { text = text.replace(nameRe(t, "g"), "$1another company"); });
  return JSON.parse(text);
}

// ---------- Prompts ----------
function writerSystem(rules) {
  return `You are a senior partner marketing strategist. You plan launches between two brands and write the launch copy.

What a plan must do:
- Find what only these two companies can do together: the thing neither could launch alone and no other pair could claim. Build everything on it.
- Give exactly 3 concepts, one per level, in this order: ${LEVELS.join(", ")}. Each must be original for this pair. Formats from outside tech are welcome when they fit: creator collaborations, limited drops, stunts, live events, residencies, editions, challenges. Make each concept a specific, vivid idea a reader can picture, not a category.
- Use the plays for this partner type as the foundation for how each concept is executed (proof, demo, sequence, channels), not as the concept itself. List the plays you used by name.
- Every concept states its day-one proof, its demo, the launch size, and a sequence relative to launch day (for example "4 weeks before", "Launch day", "Day 30"). Sequence steps name the team or company that owns them.
- Explain the reasoning behind each recommendation in terms of strategy: audience, timing, proof, risk, why this pair. Never name, cite or allude to specific past launches or other companies. Only the two brands in this pairing may be named.
- Recommend one concept for the launch size the team can support, and say why.

Grounding in the two real companies (from the brand profiles):
- Describe each company's products the way that company describes them, using its own vocabulary from the profile. No generic AI marketing language and no ad-agency slogans neither company would publish.
- Name where the two companies overlap or compete, and say how the plan handles it (fit.overlap, fit.resolution). If they don't overlap, say what each could have done alone instead.
- Say what each company gains commercially, tied to how it makes money (fit.gains_a, fit.gains_b). A plan only one side profits from won't get past either side's review.
- Launch the way these companies actually launch: follow each profile's launch pattern (formats, channels, who announces, gating, events) rather than a generic launch checklist.
- Test every recommendation: if it would read the same with two other companies' names, make it more specific to these two.
- Fit the deliverables, channels and measures to this partnership's type, audience and goal. A consumer collaboration is not measured like a B2B co-sell; don't default to pipeline metrics or a sales kit unless the partnership is sold to businesses.
- In "facts", list 2 to 5 real, dated facts the plan builds on, taken only from the profiles, with their source URLs. Everything else in the plan is a recommendation, so write it as one.

Timing and the calendar:
- You get the holidays, observances and cultural moments within three weeks of the launch date, with exact dates. Use a moment only when it genuinely fits these two brands and their audience; a forced tie-in is worse than none. It is fine to use none.
- Say which moments the plan uses and how, and which to avoid and why (quiet press weeks, noisy weeks, a day that would make the launch look like a joke or feel tone-deaf). If the launch date itself is a poor day, say so in timing_note and suggest a better nearby date.
- Only use dates from the list. You may mention a category season the list doesn't cover (a sport's season, a trade show), but don't give it a date.

Copy:
- Write copy for the recommended concept only. Brand A's copy is in brand A's voice, brand B's copy in brand B's voice, and the joint copy blends both. Follow each voice profile's tone, sentence length, and words it uses and avoids.
- Give 2 or 3 pieces per set (for example: launch post headline and opening, social post, invite or drop announcement). Use "\\n" for line breaks. Keep each piece under 90 words.
- Each voice_note is one short sentence on how that copy follows the voice.
- Write drafts as they would read on launch day ("Starting today..."), because these are drafts prepared ahead of launch.

Honesty:
- Never invent metrics, results, prices, customer names or quotes from real people. Use placeholders like [customer], [number] or [quote from partner exec] where something real is needed.
- Don't state facts about either company's products or numbers unless they're in the inputs. Frame anything else as something to confirm.
- Measures name what to track and why; targets are set at kickoff, so do not invent target numbers.
${rules ? `\nMessaging rules from the team (hard rules for all copy and reasoning):\n${rules}\n` : ""}`;
}

function brief(s, va, vb, T, cal) {
  const plays = T.plays.map(([n, d]) => `- ${n}: ${d}`).join("\n");
  const bar = QUALITY_BAR.map(([n, d]) => `- ${n}: ${d}`).join("\n");
  const voice = v => `${v.brand}
  Tone: ${v.tone}
  Sentence length: ${v.sentence_length}
  Uses: ${v.uses.join(", ") || "n/a"}
  Avoids: ${v.avoids.join(", ") || "n/a"}
  Launch post structure: ${v.structure || "n/a"}
  Positioning, in its words: ${v.positioning || "n/a"}
  How it launches: ${v.launch_pattern || "n/a"}
  How it makes money: ${v.business || "n/a"}
  Sourced facts: ${(v.facts || []).map(f => `${f.fact} (${f.source})`).join("; ") || "none found"}`;
  const rel = n => n === 0 ? "launch day" : n < 0 ? `${-n} days before launch` : `${n} days after launch`;
  const moments = cal.moments.map(m => `- ${m.date} (${rel(m.offset)}): ${m.name} [${m.kind}; ${m.region}; themes: ${m.themes.join(", ")}]${m.note ? ` ${m.note}` : ""}`).join("\n") || "- none";
  const months = cal.months.map(m => `- ${m.name} [${m.region}; themes: ${m.themes.join(", ")}]${m.note ? ` ${m.note}` : ""}${m.inLaunchMonth ? " (launch month)" : ""}`).join("\n") || "- none";
  return `<pairing>
Brand A: ${s.a}
Brand B: ${s.b}
Who brand B serves: ${s.cust}
Partner type: ${T.label} (${T.sub})
Launch size the team can support: ${SIZES[s.tier]}
Launch date: ${s.date} (${new Date(s.date + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })})
</pairing>

<plays_for_this_partner_type>
${plays}
</plays_for_this_partner_type>

<quality_bar>
What the strongest recent AI partner launches had in common. Every plan is graded on this before anyone sees it.
${bar}
</quality_bar>

<calendar>
Dated moments from ${cal.window.from} to ${cal.window.to}:
${moments}
Months and seasons in the window:
${months}
</calendar>

<voice_a>
${voice(va)}
</voice_a>

<voice_b>
${voice(vb)}
</voice_b>`;
}

const libraryForCheck = () => LAUNCHES.map(l => ({ id: l.id, pair: `${l.lab} × ${l.partner}`, type: l.type, hook: l.hook, assets: l.assets, sequence: l.sequence, lesson: l.lesson }));

async function review(run, step, context, rules, plan) {
  return ask(run, step, { schema: CHECK_SCHEMA, effort: EFFORT.review,
    system: "You are a strict reviewer of partner launch plans. You check that every concept is original and that the plan meets the quality bar. Be specific about gaps and give a concrete fix for each. Do not rewrite the plan.",
    user: `${context}

<past_launches>
Internal reference only. A concept "copies" a past launch if its core idea, hook or format would read as the same launch with different names. Shared execution plays (a live demo, opt-in first) are fine.
${JSON.stringify(libraryForCheck())}
</past_launches>
${rules ? `\n<messaging_rules>\n${rules}\n</messaging_rules>\n` : ""}
<plan>
${JSON.stringify(plan)}
</plan>

Check:
1. Originality: for each concept, the closest past launch id, the overlap (none, partial, copy), why, and a fix that makes it original if overlap is partial or copy.
2. Quality bar: one entry per criterion, using the criterion's exact name from the quality bar, pass or gap for the recommended concept, with a note and a fix.
3. Other: any invented metric, quote or product fact, any company named other than the two brands, any reference to a past launch, a calendar date not in the list or a forced holiday tie-in, copy that breaks a voice profile or a messaging rule, a "why only these two" that another pair could claim, a recommendation that would read the same for any two companies, product descriptions that don't match how the company describes itself, a launch plan that ignores a brand's own launch pattern, a "fact" that isn't in the brand profiles or lacks a source.`
  });
}
const gapsOf = c => [
  ...c.originality.filter(o => o.overlap !== "none").map(o => ({ area: "Originality", detail: `${o.level}: ${o.why}`, fix: o.fix })),
  ...c.quality.filter(q => q.status === "gap").map(q => ({ area: q.criterion, detail: q.note, fix: q.fix })),
  ...c.other.map(o => ({ area: "Other", detail: o.issue, fix: o.fix }))
];

// ---------- Handler ----------
module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "Use POST." }); return; }
  if (!process.env.ANTHROPIC_API_KEY) { res.status(503).json({ error: "Not configured." }); return; }
  client = client || new Anthropic();

  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; count = 0; perIp.clear(); }
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0] || "anon";
  if (count >= DAILY_LIMIT || (perIp.get(ip) || 0) >= PER_IP) { res.status(429).json({ error: "Daily limit reached. Try again tomorrow." }); return; }

  let b = {};
  try { b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {}); } catch (e) { res.status(400).json({ error: "Bad request." }); return; }
  const s = {
    a: clean(b.a, 40), b: clean(b.b, 40), cust: clean(b.cust, 80) || "their customers",
    type: PARTNER_TYPES[b.type] ? b.type : "model_in_product",
    tier: SIZES[b.tier] ? String(b.tier) : "2",
    date: /^\d{4}-\d{2}-\d{2}$/.test(b.date || "") ? b.date : today
  };
  if (!s.a || !s.b) { res.status(400).json({ error: "Name both brands." }); return; }
  count++; perIp.set(ip, (perIp.get(ip) || 0) + 1);
  const T = PARTNER_TYPES[s.type];
  const rules = readRules();
  const cal = momentsNear(s.date);
  const run = newRun();

  try {
    const [va, vb] = await Promise.all([voiceFor(run, s.a), voiceFor(run, s.b)]);
    const context = brief(s, va, vb, T, cal);
    const system = writerSystem(rules);

    // Draft, then review and revise until the review passes (or the round limit).
    let plan = await ask(run, "draft", { system, schema: PLAN_SCHEMA, effort: EFFORT.draft, user: `${context}\n\nWrite the plan for ${s.a} × ${s.b}.` });
    let check = await review(run, "review 1", context, rules, plan);
    const firstReview = check;
    const rounds = [];
    // On Vercel the function has 300 seconds, so a second round only starts with time to spare.
    const timeLeft = () => !process.env.VERCEL || Date.now() - run.started < 140000;
    while (gapsOf(check).length && rounds.length < MAX_ROUNDS && (rounds.length === 0 || timeLeft())) {
      const gaps = gapsOf(check);
      rounds.push(gaps);
      plan = await ask(run, `revise ${rounds.length}`, { system, schema: PLAN_SCHEMA, effort: EFFORT.draft,
        user: `${context}\n\n<draft_plan>\n${JSON.stringify(plan)}\n</draft_plan>\n\n<review>\n${gaps.map(g => `- ${g.area}: ${g.detail} Fix: ${g.fix}`).join("\n")}\n</review>\n\nReturn the full plan for ${s.a} × ${s.b} with every review point fixed. Keep what already works.` });
      check = await review(run, `review ${rounds.length + 1}`, context, rules, plan);
    }
    console.log(JSON.stringify({ pair: `${s.a} × ${s.b}`, firstReview, finalReview: check, rounds: rounds.length }));

    // Name filter: no past launch or outside company may appear in the plan.
    const banned = bannedNames(s.a, s.b);
    let hits = findNames(plan, banned);
    const namesFound = hits.length;
    if (hits.length) {
      plan = await ask(run, "name filter", { system, schema: PLAN_SCHEMA, effort: EFFORT.fix,
        user: `${context}\n\n<plan>\n${JSON.stringify(plan)}\n</plan>\n\nThis plan names companies or products outside the pairing: ${hits.join(", ")}. Return the same plan with those names removed and the sentences rewritten so they still read well. Change nothing else.` });
      hits = findNames(plan, banned);
      if (hits.length) plan = stripNames(plan, hits);
    }

    // The record of how this plan was made, shown on the plan page. Review text is name-filtered too.
    const finalQuality = QUALITY_BAR.map(([name]) => {
      const q = check.quality.find(x => x.criterion.toLowerCase() === name.toLowerCase());
      return { criterion: name, status: q ? q.status : "pass", note: q ? q.note : "" };
    });
    let process_ = {
      library: { launches: LAUNCHES.length, underperformed: LAUNCHES.filter(l => l.flop).length, labs: [...new Set(LAUNCHES.map(l => l.lab))].length, scored_on: ["Attention", "Adoption", "Durability"] },
      plays: { type: T.label, names: T.plays.map(p => p[0]) },
      voices: { a: { source: va.source, searches: va.searches || 0 }, b: { source: vb.source, searches: vb.searches || 0 } },
      calendar: { window: cal.window, checked: cal.moments.length + cal.months.length },
      review: {
        criteria: QUALITY_BAR.length,
        first: { gaps: gapsOf(firstReview).length, areas: [...new Set(gapsOf(firstReview).map(g => g.area))] },
        rounds: rounds.length,
        fixed: rounds.flat().map(g => ({ area: g.area, fix: g.fix })).slice(0, 12),
        final: { quality: finalQuality, passed: finalQuality.filter(q => q.status === "pass").length, originality: check.originality.map(o => ({ level: o.level, overlap: o.overlap })), open: gapsOf(check).length }
      },
      names: { checked: true, removed: namesFound },
      rules: rules ? rules.split("\n").length : 0,
      run: { model: MODEL_NAMES[MODEL] || MODEL, test: TEST, seconds: Math.round((Date.now() - run.started) / 1000), calls: run.calls, generated: new Date().toISOString() }
    };
    if (findNames(process_, banned).length) process_ = stripNames(process_, findNames(process_, banned));
    console.log(JSON.stringify({ usage: { input: run.input, cacheRead: run.cacheRead, output: run.output, searches: run.searches, est_cost_usd: cost(run), steps: run.steps } }));

    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({
      tagline: TAGLINE,
      pairing: { a: s.a, b: s.b, cust: s.cust, type: s.type, typeLabel: T.label, tier: s.tier, date: s.date },
      voices: { a: va, b: vb },
      calendar: cal,
      plan,
      process: process_,
      usage: { input_tokens: run.input, output_tokens: run.output, cache_read_tokens: run.cacheRead, web_searches: run.searches, est_cost_usd: cost(run), steps: run.steps }
    });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "Could not write the plan.", detail: String((e && e.message) || e).slice(0, 200), est_cost_usd: cost(run) });
  }
};

module.exports.config = { maxDuration: 300 };
// For local tests and scripts. Not reachable over HTTP.
module.exports._test = { bannedNames, findNames, stripNames, readRules, PLAN_SCHEMA, MODEL, setClient: c => { client = c; } };
