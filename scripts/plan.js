// Writes one plan from the terminal, saves it, and prints what it cost.
//
//   node scripts/plan.js --test                      cheapest: Claude Haiku 5.5 (a few cents)
//   node scripts/plan.js                              default: Claude Sonnet 5.5, one review round
//   node scripts/plan.js --best                       Claude Opus 5.5, two review rounds (most expensive)
//   node scripts/plan.js --a Anthropic --b Strava --type product_in_ours --tier 2 --date 2027-03-02 \
//        --cust "runners, riders and other athletes" --out samples/anthropic-strava.json
//
// Types: model_in_product, product_in_ours, distribution, commerce, services. Tiers: 1 full, 2 standard, 3 light.
// Without --out, the plan is saved to plans/<a>-<b>.json (gitignored). To publish one, review it, copy it to
// samples/<name>.json and share /?p=<name>.

const fs = require("fs");
const path = require("path");
const ensureKey = require("./_key");

const args = process.argv.slice(2);
const flag = name => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
if (args.includes("--test")) process.env.PLAN_TEST = "1";
if (args.includes("--best")) process.env.PLAN_MODEL = "claude-opus-5-5";

const input = {
  a: flag("a") || "Anthropic", b: flag("b") || "Strava",
  cust: flag("cust") || "runners, riders and other athletes",
  type: flag("type") || "product_in_ours", tier: flag("tier") || "2", date: flag("date") || "2027-03-02"
};
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const out = path.resolve(flag("out") || path.join("plans", `${slug(input.a)}-${slug(input.b)}${process.env.PLAN_TEST ? "-test" : ""}.json`));

ensureKey().then(() => {
  const handler = require("../api/plan.js");
  console.log(`Writing ${input.a} × ${input.b} with ${handler._test.MODEL}${process.env.PLAN_TEST ? " (test mode)" : ""}. This takes a few minutes.`);
  const started = Date.now();
  const res = {
    code: 200, status(c) { this.code = c; return this; }, setHeader() {},
    json(body) {
      const secs = Math.round((Date.now() - started) / 1000);
      if (this.code !== 200) {
        console.error(`Failed after ${secs}s:`, body.error, body.detail || "");
        if (body.est_cost_usd != null) console.error(`Spent before failing: about $${body.est_cost_usd}`);
        process.exit(1);
      }
      const { usage, ...rest } = body;
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, JSON.stringify({ ...rest, sample: true }, null, 2) + "\n");
      const p = body.process;
      console.log(`\nDone in ${secs}s. Saved ${path.relative(process.cwd(), out)}`);
      console.log(`Review: ${p.review.first.gaps} gaps in the draft, ${p.review.rounds} revision round(s), final ${p.review.final.passed}/${p.review.criteria} on the quality bar, ${p.review.final.open} open.`);
      console.log(`Steps: ${usage.steps.map(s => `${s.step} ${s.seconds}s`).join(", ")}`);
      console.log(`Tokens: ${usage.input_tokens} in, ${usage.output_tokens} out, ${usage.web_searches} web searches.`);
      console.log(`Estimated cost: $${usage.est_cost_usd}`);
    }
  };
  return handler({ method: "POST", headers: {}, body: input }, res);
});
