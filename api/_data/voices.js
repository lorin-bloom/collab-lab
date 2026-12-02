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
    note: "Measured and specific: facts first, no hype, safety stated as a practice rather than a slogan."
  },
  openai: {
    brand: "OpenAI",
    aliases: ["openai", "chatgpt", "open ai"],
    tone: "Confident, upbeat and ambitious. Frames launches as a step toward broad benefit and new ways of working. Warm and simple in product copy, bigger and more visionary in partnership posts.",
    sentence_length: "Short to medium (8 to 20 words). Key takeaways as bullets up front.",
    uses: ["today", "introducing", "now", "people", "everyone", "help", "build", "move faster", "workflows", "agentic", "real economic value"],
    avoids: ["hedging and caveats", "technical depth in launch copy", "negative or critical framing", "jargon in consumer-facing lines"],
    structure: "Key takeaways first, then a lead paragraph on what's new, executive quotes, program details, and recognizable names as credibility.",
    note: "Confident and forward-looking: short declaratives, big framing, warm in product copy."
  }
};

function findVoice(name) {
  const n = String(name || "").toLowerCase().trim();
  return Object.values(VOICES).find(v => v.aliases.some(a => n === a || n.startsWith(a + " "))) || null;
}

module.exports = { VOICES, findVoice };
