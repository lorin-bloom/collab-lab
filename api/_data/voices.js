// Brand voice profiles, built from each brand's recent launch posts, website and social.
// Brands not listed here get a profile built at request time with web search (see plan.js).
// Researched December 2026.

const VOICES = {
  anthropic: {
    brand: "Anthropic",
    aliases: ["anthropic", "claude"],
    tone: "Calm, precise and measured. States facts plainly and lets numbers and customers carry the claim. Serious about safety and reliability without sounding defensive.",
    sentence_length: "Medium (15 to 25 words), often two clauses joined by 'and'. Occasional short sentence for emphasis.",
    uses: ["help", "trusted", "reliable", "safely", "today", "to date", "enterprise", "frontier", "teams", "plain specifics: counts, model names, what changes"],
    avoids: ["exclamation marks", "hype words (revolutionary, game-changing, magic)", "superlatives that aren't measurable", "emoji", "vague futurism"],
    structure: "Plain headline naming both parties and what happens. Lead with the concrete fact (scale, availability), then specifics, then quotes, then how to get started.",
    note: "Measured and specific: facts first, no hype, safety stated as a practice rather than a slogan.",
    positioning: "Claude is described as a reliable, capable AI for real work, especially coding, agents and enterprise use. Differentiation is framed through safety research, reliability and trust rather than spectacle.",
    launch_pattern: "Announces on its own newsroom with a same-day partner post; enterprise deals lead with scale and named customers. Product access is often staged through partner early-access programs before wider release.",
    business: "Sells API usage and Claude subscriptions; partnerships should grow usage on its platform or through cloud and enterprise channels.",
    facts: []
  },
  openai: {
    brand: "OpenAI",
    aliases: ["openai", "chatgpt", "open ai"],
    tone: "Confident, upbeat and ambitious. Frames launches as a step toward broad benefit and new ways of working. Warm and simple in product copy, bigger and more visionary in partnership posts.",
    sentence_length: "Short to medium (8 to 20 words). Key takeaways as bullets up front.",
    uses: ["today", "introducing", "now", "people", "everyone", "help", "build", "move faster", "workflows", "agentic", "real economic value"],
    avoids: ["hedging and caveats", "technical depth in launch copy", "negative or critical framing", "jargon in consumer-facing lines"],
    structure: "Key takeaways first, then a lead paragraph on what's new, executive quotes, program details, and recognizable names as credibility.",
    note: "Confident and forward-looking: short declaratives, big framing, warm in product copy.",
    positioning: "ChatGPT is framed as the everyday AI for everyone, and OpenAI's platform as the place to build. Partnerships are framed as bringing frontier intelligence to where people already work.",
    launch_pattern: "Big announcements on its own site with key takeaways first and executive quotes, amplified on X; consumer features roll out by plan and region.",
    business: "Sells ChatGPT subscriptions, enterprise seats and API usage; partnerships should grow reach, seats or usage.",
    facts: []
  },
  perplexity: {
    brand: "Perplexity",
    aliases: ["perplexity", "perplexity ai", "perplexity computer", "comet"],
    tone: "Confident, compact and practical. Short declarative lines, then specifics. Accuracy and sources are the recurring promise; enterprise copy stays concrete about security and admin control.",
    sentence_length: "Short (5 to 15 words), often stacked fragments in a rhythm, e.g. three-beat lines.",
    uses: ["answers", "accurate", "cited", "sources", "Computer", "connectors", "workflows", "teammates", "plain language", "live company data"],
    avoids: ["hype adjectives", "vague futurism", "long paragraphs", "claims without a source"],
    structure: "Changelog and blog: headline naming the feature, an availability line by plan, a short paragraph, 'Try Computer to:' with three quoted example prompts, then 'Learn more' links. Blog posts often include a 'starting from our own experience' section.",
    note: "Short, sourced and practical: what you can now ask or do, who has it, and how it stays secure.",
    positioning: "Perplexity is the answer engine with cited sources; Computer is a multi-model agent that routes work across about 20 models and 400+ apps. Enterprise value is accuracy, verifiability and governance (no training on customer data, SOC 2 Type II, SSO).",
    launch_pattern: "Ships in the changelog every two to four weeks, gated by plan rather than waitlist, with example prompts and a help-center setup article; big launches land at its Ask event. Data partners usually issue their own release while Perplexity ships the connector.",
    business: "Sells Pro and Max subscriptions and Enterprise seats; partnerships should grow seats, usage or data that makes answers more valuable.",
    facts: [
      { fact: "Computer for Enterprise launched March 11, 2026: 20 models, 400+ applications.", source: "https://x.com/perplexity_ai/status/2031799033489211771" },
      { fact: "Computer connected to Snowflake on May 14, 2026, with a Data Map semantic layer and Snowflake permissions as the boundary.", source: "https://www.perplexity.ai/hub/blog/computer-brings-data-science-to-every-team" },
      { fact: "PayPal runs Perplexity Enterprise with 3,700+ weekly users.", source: "https://www.perplexity.ai/hub/customers/paypal" }
    ]
  }
};

function findVoice(name) {
  const n = String(name || "").toLowerCase().trim();
  return Object.values(VOICES).find(v => v.aliases.some(a => n === a || n.startsWith(a + " "))) || null;
}

module.exports = { VOICES, findVoice };
