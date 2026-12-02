// INTERNAL launch library. Never sent to the browser and never named in a plan.
// The server uses it for two things only: (1) the originality check, so no concept
// copies a past launch, and (2) the name filter, so no launch or partner leaks into
// a plan. The strategy the plans actually use is derived from it in strategy.js.
//
// Rules for this file:
// - Every result is sourced. Anything not public is "unknown". No estimates.
// - Scores: high | medium | low | unknown, each with a confidence label.
//   Attention  = engagement vs. that company's usual launches, press pickup, discussion.
//   Adoption   = usage numbers shared after launch.
//   Durability = whether the partnership expanded later.
// - Researched December 2026. Re-check sources before relying on a score.

const LAUNCHES = [
  {
    id: "m365-copilot-claude",
    lab: "Anthropic", partner: "Microsoft", date: "2025-09-24",
    type: "model_in_product",
    hook: "Model choice: Claude joins the models behind Microsoft 365 Copilot.",
    assets: ["Microsoft 365 blog post", "Anthropic news post", "Copilot Studio and admin docs"],
    sequence: "Announced on Microsoft's blog with an Anthropic post the same day. Opt-in only: Claude in the Researcher agent through the Frontier early-access program, and as a model choice in Copilot Studio. Admins enable it in the admin center.",
    results: {
      usage: "unknown",
      later: "Microsoft announced Copilot Cowork on 2026-03-09, an agent built on Anthropic's Claude agent technology, later made generally available."
    },
    scores: {
      attention: { level: "high", confidence: "medium", why: "Broad tier-one tech press on day one, framed as Microsoft diversifying beyond OpenAI." },
      adoption: { level: "unknown", confidence: "low", why: "No usage numbers for Claude inside Copilot have been published." },
      durability: { level: "high", confidence: "high", why: "Expanded within six months into a Claude-based agent product inside Microsoft 365." }
    },
    lesson: "Opt-in early access let the partner ship without risk, and the deeper product came once trust was there. Launch day had no proof of use.",
    sources: [
      "https://www.microsoft.com/en-us/microsoft-365/blog/2025/09/24/expanding-model-choice-in-microsoft-365-copilot/",
      "https://www.anthropic.com/news/claude-now-available-in-microsoft-365-copilot",
      "https://www.engadget.com/ai/microsoft-adds-claude-models-to-copilot-365-185032970.html",
      "https://www.axios.com/2026/03/09/microsoft-copilot-cowork-anthropic",
      "https://fortune.com/2026/03/09/microsoft-copilot-cowork-ai-agents-anthropic-e7-m365-saas/"
    ]
  },
  {
    id: "alexa-plus-claude",
    lab: "Anthropic", partner: "Amazon (Alexa+)", date: "2025-02-26",
    type: "model_in_product",
    hook: "A new Alexa that gets things done, with Claude among the models behind it.",
    assets: ["Live product event with on-stage demos", "Anthropic news post", "Claude customer story"],
    sequence: "Live consumer event first, then a waitlist and early access tied to newer Echo devices, then general US availability included with Prime on 2026-02-04.",
    results: {
      usage: "Over a million people had early access by June 2025 (TechCrunch). Claude's share of requests is disputed: CNBC sources said Claude handled most complex requests; Amazon denied it.",
      later: "Opened to all US users 2026-02-04, described as running on Amazon Nova and Anthropic models."
    },
    scores: {
      attention: { level: "high", confidence: "high", why: "Consumer press event with live demos and wide mainstream coverage." },
      adoption: { level: "medium", confidence: "low", why: "Product-level numbers exist, but Claude's part of them cannot be separated." },
      durability: { level: "medium", confidence: "medium", why: "Still in the product at general availability, but as one of several models." }
    },
    lesson: "A live demo of real tasks carried the launch. The model partner stayed in the background, so it gained less brand credit.",
    sources: [
      "https://www.anthropic.com/news/claude-and-alexa-plus",
      "https://techcrunch.com/2025/06/23/over-a-million-people-now-have-access-to-the-gen-ai-powered-alexa",
      "https://techrepublic.com/article/news-amazon-alexa-ai-all-us-users",
      "https://www.pymnts.com/?p=2504184"
    ]
  },
  {
    id: "apple-intelligence-chatgpt",
    lab: "OpenAI", partner: "Apple", date: "2024-12-11",
    type: "model_in_product",
    hook: "ChatGPT built into Siri and Writing Tools, no account needed.",
    assets: ["Developer conference keynote segment (announced June 2024)", "OpenAI blog and help-center articles", "OS release notes"],
    sequence: "Announced at the developer keynote, shipped six months later in an OS update, with an optional ChatGPT account link.",
    results: {
      usage: "unknown",
      later: "Apple announced a multiyear deal for Gemini to underpin its foundation models and Siri (January 2026). iOS 27 lets users pick Claude or Gemini instead of ChatGPT."
    },
    scores: {
      attention: { level: "high", confidence: "high", why: "Keynote moment with mainstream coverage." },
      adoption: { level: "unknown", confidence: "low", why: "No usage data published by either company." },
      durability: { level: "low", confidence: "medium", why: "Went from the only built-in assistant to one option among several within 18 months." }
    },
    lesson: "Being a hand-off inside someone else's product gave reach but no lock-in. With no exclusive capability, the slot was easy to open to rivals.",
    sources: [
      "https://help.openai.com/en/articles/10263570-using-chatgpt-with-apple-intelligence",
      "https://tidbits.com/2026/01/14/apple-turns-to-googles-gemini-to-power-siri-and-apple-intelligence/",
      "https://www.macrumors.com/2026/06/09/ios-27-third-party-chatbots-apple-intelligence/"
    ]
  },
  {
    id: "mattel-openai",
    lab: "OpenAI", partner: "Mattel", date: "2025-06-12",
    type: "model_in_product", flop: true,
    hook: "A toymaker and an AI lab team up on AI-powered play experiences and toy design.",
    assets: ["Joint press release", "Executive quotes", "No product or demo"],
    sequence: "Announcement only, with a first product promised later in the year. No product followed in 2025.",
    results: {
      usage: "None. No product shipped. Mattel told Axios in December 2025 it would miss its 2025 target, and OpenAI said nothing was planned for the holidays.",
      later: "Children's advocacy groups campaigned against AI toys, and senators asked toy companies for transparency."
    },
    scores: {
      attention: { level: "high", confidence: "high", why: "Iconic brands drove wide coverage, much of it critical." },
      adoption: { level: "low", confidence: "high", why: "Nothing launched to adopt." },
      durability: { level: "low", confidence: "medium", why: "Public timeline slipped and no expansion has been announced." }
    },
    lesson: "Announcing a partnership with no product and no answer for the audience's biggest worry (kids and safety) let critics define the story.",
    sources: [
      "https://www.businesswire.com/news/home/20250612837488/en/Mattel-and-OpenAI-Announce-Strategic-Collaboration",
      "https://www.axios.com/2025/12/15/mattel-openai-toys-kids",
      "https://pirg.org/media-center/statement-mattel-openai-delay-ai-product-launch-as-senators-demand-transparency-from-toy-companies/"
    ]
  },
  {
    id: "apps-in-chatgpt",
    lab: "OpenAI", partner: "Booking.com, Canva, Coursera, Figma, Expedia, Spotify, Zillow", date: "2025-10-06",
    type: "product_in_ours",
    hook: "Apps you can chat with, right inside ChatGPT.",
    assets: ["Developer-day keynote with live app demos", "Apps SDK (built on MCP) and docs", "Launch blog", "App directory and open submissions (December 2025)"],
    sequence: "Keynote demos with seven launch partners live the same day for logged-in users outside the EU, a named 'coming soon' list, then an open directory two months later.",
    results: {
      usage: "unknown for apps. ChatGPT itself had 800 million weekly users at launch (stated on stage). Bloomberg reported in March 2026 that results lagged and developers lacked usage data.",
      later: "Third-party counts showed about 15,000 directory listings by November 2026; the directory moved into a broader plugins catalog in July 2026."
    },
    scores: {
      attention: { level: "high", confidence: "high", why: "Keynote centerpiece with wide coverage and hands-on reviews." },
      adoption: { level: "low", confidence: "low", why: "Listings grew, but no usage numbers were shared and reporting described weak results." },
      durability: { level: "medium", confidence: "medium", why: "The platform continued and grew in listings, but partners did not report expansions." }
    },
    lesson: "Live demos with famous apps made the idea instantly clear. Without usage data shared back to partners, momentum faded after launch.",
    sources: [
      "https://techcrunch.com/2025/10/06/openai-launches-apps-inside-of-chatgpt/",
      "https://venturebeat.com/ai/openai-announces-apps-sdk-allowing-chatgpt-to-launch-and-run-third-party",
      "https://openai.com/index/developers-can-now-submit-apps-to-chatgpt/",
      "https://www.bloomberg.com/news/articles/2026-03-30/openai-s-chatgpt-app-store-took-aim-at-apple-but-results-lag-so-far",
      "https://fourweekmba.com/ai-chatgpt-apps-top-15000-after-a-75-jump-in-just-23-days/"
    ]
  },
  {
    id: "claude-connectors-directory",
    lab: "Anthropic", partner: "Notion, Canva, Stripe, Figma and others", date: "2025-07-14",
    type: "product_in_ours",
    hook: "Discover tools that work with Claude.",
    assets: ["Launch blog with one concrete task per partner", "Browsable directory in the product", "Partner-built MCP connectors"],
    sequence: "Directory launched with partner-built connectors for remote services and desktop apps; partners announced on their own channels.",
    results: {
      usage: "unknown",
      later: "The directory kept growing into a larger catalog of connectors and plugins."
    },
    scores: {
      attention: { level: "medium", confidence: "low", why: "Covered by tech press, smaller than a keynote launch." },
      adoption: { level: "unknown", confidence: "low", why: "No usage numbers published." },
      durability: { level: "high", confidence: "medium", why: "Became a standing catalog that partners keep joining." }
    },
    lesson: "Each partner was shown doing one specific job (brief to social post, design to code), which made the value obvious without a big event.",
    sources: [
      "https://www.anthropic.com/news/connectors-directory",
      "https://www.techradar.com/computing/artificial-intelligence/you-dont-have-to-explain-everything-to-claude-anymore-its-finally-in-your-apps",
      "https://claude.com/connectors"
    ]
  },
  {
    id: "snowflake-anthropic",
    lab: "Anthropic", partner: "Snowflake", date: "2025-12-03",
    type: "distribution",
    hook: "$200 million partnership to bring agentic AI to global enterprises.",
    assets: ["Joint press release", "Anthropic news post", "CEO quotes", "Customer quotes (Intercom, Simon Data)", "Quickstart guide", "Customer story page"],
    sequence: "Expanded an existing partnership. Announced with usage already in hand, a new model available on day one, and a quickstart so customers could start the same day.",
    results: {
      usage: "At launch: thousands of Snowflake customers processing trillions of Claude tokens per month; above 90% accuracy on complex text-to-SQL in Snowflake's internal benchmarks.",
      later: "unknown"
    },
    scores: {
      attention: { level: "medium", confidence: "medium", why: "Business and trade press; the dollar figure drove headlines." },
      adoption: { level: "medium", confidence: "medium", why: "Usage was disclosed at launch, not later." },
      durability: { level: "high", confidence: "high", why: "The launch itself was an expansion of a working partnership." }
    },
    lesson: "Day-one proof (real usage, a benchmark, named customers) plus a same-day way to start made a big number credible.",
    sources: [
      "https://www.anthropic.com/news/snowflake-anthropic-expanded-partnership",
      "https://www.snowflake.com/en/news/press-releases/snowflake-and-anthropic-announce-200-million-partnership-to-bring-agentic-ai-to-global-enterprises/",
      "https://techcrunch.com/2025/12/04/anthropic-signs-200m-deal-to-bring-its-llms-to-snowflakes-customers",
      "https://www.theregister.com/2025/12/04/anthropic_snowflake_agent_ai/"
    ]
  },
  {
    id: "databricks-anthropic",
    lab: "Anthropic", partner: "Databricks", date: "2025-03-26",
    type: "distribution",
    hook: "Landmark five-year deal to bring Claude natively to the Data Intelligence Platform.",
    assets: ["Joint press release", "Executive quotes", "Press briefings"],
    sequence: "Single announcement; native availability for 10,000+ customers with the newest model at launch.",
    results: {
      usage: "unknown. WSJ reported a $100 million joint revenue expectation over five years.",
      later: "No expansion found. Databricks signed a similar deal with OpenAI in September 2025."
    },
    scores: {
      attention: { level: "medium", confidence: "medium", why: "Business press coverage, driven by the revenue figure." },
      adoption: { level: "unknown", confidence: "low", why: "No usage numbers published." },
      durability: { level: "medium", confidence: "low", why: "Still in place, but the partner signed a near-identical deal with a rival." }
    },
    lesson: "Access alone is easy to copy: the partner matched it with a competitor within six months.",
    sources: [
      "https://www.databricks.com/company/newsroom/press-releases/databricks-and-anthropic-sign-landmark-deal-bring-claude-models",
      "https://the-decoder.com/anthropic-and-databricks-close-100-million-dollar-deal-for-ai-agents/",
      "https://siliconangle.com/2025/09/25/databricks-openai-team-100m-deal-simplify-enterprise-ai-deployment/"
    ]
  },
  {
    id: "azure-foundry-claude",
    lab: "Anthropic", partner: "Microsoft and NVIDIA", date: "2025-11-18",
    type: "distribution",
    hook: "Claude becomes the only frontier model on all three major clouds.",
    assets: ["Coordinated posts from all three companies", "CEO video conversation", "Compute and investment terms"],
    sequence: "One coordinated announcement across three company blogs, bundling compute, investment and distribution.",
    results: {
      usage: "unknown",
      later: "Followed by Copilot Cowork on Claude inside Microsoft 365 (March 2026)."
    },
    scores: {
      attention: { level: "high", confidence: "medium", why: "Dollar figures and three big names drove wide business coverage." },
      adoption: { level: "unknown", confidence: "low", why: "No usage numbers published." },
      durability: { level: "high", confidence: "medium", why: "Part of a relationship that kept deepening across products." }
    },
    lesson: "A distribution deal tied to deeper commitments on both sides signals durability. The 'only one on all three' framing was a claim nobody else could make.",
    sources: [
      "https://www.anthropic.com/news/microsoft-nvidia-anthropic-announce-strategic-partnerships",
      "https://blogs.microsoft.com/blog/2025/11/18/microsoft-nvidia-and-anthropic-announce-strategic-partnerships/",
      "https://blogs.nvidia.com/blog/microsoft-nvidia-anthropic-announce-partnership"
    ]
  },
  {
    id: "gpt-oss-aws",
    lab: "OpenAI", partner: "Amazon Web Services", date: "2025-08-05",
    type: "distribution",
    hook: "OpenAI models on AWS for the first time.",
    assets: ["AWS News Blog post", "About Amazon post", "Product docs"],
    sequence: "Open-weight models in one Bedrock region and several SageMaker regions on day one; later custom model import (November 2025) and GovCloud (April 2026).",
    results: {
      usage: "unknown",
      later: "Steady product expansions: custom weight import and government regions."
    },
    scores: {
      attention: { level: "high", confidence: "medium", why: "'First time' framing made it news beyond developer press." },
      adoption: { level: "unknown", confidence: "low", why: "No usage numbers published." },
      durability: { level: "medium", confidence: "medium", why: "Incremental product expansions, no larger joint program announced in this line." }
    },
    lesson: "A genuine first is its own hook. Launching in a single region kept day one small.",
    sources: [
      "https://aws.amazon.com/blogs/aws/openai-open-weight-models-now-available-on-aws",
      "https://aws.amazon.com/about-aws/whats-new/2025/11/bedrock-model-import-openai-gpt-oss-models",
      "https://aws.amazon.com/about-aws/whats-new/2026/04/openai-gpt-oss-nvidia-nemotron-govcloud/"
    ]
  },
  {
    id: "instant-checkout",
    lab: "OpenAI", partner: "Etsy, Shopify, Stripe", date: "2025-09-29",
    type: "commerce",
    hook: "Buy it in ChatGPT.",
    assets: ["Launch blog", "Open protocol released with a payments partner", "Etsy live on day one", "Named Shopify brands as 'coming soon'"],
    sequence: "Live with one marketplace on day one, single-item purchases only, with a larger merchant base promised next.",
    results: {
      usage: "unknown",
      later: "In March 2026 OpenAI moved in-chat checkout into apps, and Shopify shifted to listing products in ChatGPT with checkout on merchant sites."
    },
    scores: {
      attention: { level: "high", confidence: "high", why: "Framed as a challenge to Google and Amazon; wide coverage." },
      adoption: { level: "low", confidence: "medium", why: "No usage shared; the model was scaled back within six months." },
      durability: { level: "low", confidence: "medium", why: "The core mechanic was retired in its original form." }
    },
    lesson: "A bold hook outran the product. Moving the purchase away from the merchant's own systems hurt the experience merchants cared about.",
    sources: [
      "https://techcrunch.com/2025/09/29/openai-takes-on-google-amazon-with-new-agentic-shopping-system",
      "https://www.modernretail.co/technology/shopify-says-purchases-are-coming-inside-chatgpt-through-agentic-storefronts-as-openai-retreats-on-instant-checkout/",
      "https://www.digitalcommerce360.com/2026/03/17/shopify-integration-with-chatgpt-changes/"
    ]
  },
  {
    id: "walmart-openai",
    lab: "OpenAI", partner: "Walmart", date: "2025-10-14",
    type: "commerce", flop: true,
    hook: "AI-first shopping: buy from Walmart directly in ChatGPT.",
    assets: ["Corporate newsroom post", "CEO quotes", "Broad business press"],
    sequence: "Big announcement, then about 200,000 products went live through in-chat checkout from November 2025.",
    results: {
      usage: "Walmart said in-chat conversion was three times lower than when users clicked through to its website.",
      later: "Walmart ended the in-chat checkout pilot in March 2026 and moved to putting its own assistant, Sparky, inside ChatGPT with checkout on Walmart's systems."
    },
    scores: {
      attention: { level: "high", confidence: "high", why: "The largest retailer plus ChatGPT; national news coverage." },
      adoption: { level: "low", confidence: "high", why: "The partner itself disclosed weak conversion." },
      durability: { level: "low", confidence: "medium", why: "Original model ended in five months; the relationship continued in a different form." }
    },
    lesson: "Scale of announcement was not matched by a tested experience. The partner's customers wanted the partner's own experience, not a generic one.",
    sources: [
      "https://corporate.walmart.com/news/2025/10/14/walmart-partners-with-openai-to-create-ai-first-shopping-experiences",
      "https://searchengineland.com/walmart-chatgpt-checkout-converted-worse-472071",
      "https://www.retaildive.com/news/walmart-sparky-chatgpt-instant-checkout/815647/"
    ]
  },
  {
    id: "deloitte-anthropic",
    lab: "Anthropic", partner: "Deloitte", date: "2025-10-06",
    type: "services",
    hook: "Anthropic's largest enterprise deployment: Claude for 470,000 Deloitte people.",
    assets: ["Anthropic news post", "Deloitte press release", "Certification program", "Center of Excellence", "Executive quotes"],
    sequence: "Expanded a 2024 alliance. Led with internal scale, then a certification program for 15,000 professionals and industry solutions for regulated sectors.",
    results: {
      usage: "unknown (access numbers only).",
      later: "Deloitte and Anthropic later announced the certification program as launched."
    },
    scores: {
      attention: { level: "high", confidence: "medium", why: "Wide coverage, amplified because it landed the same day as an unrelated story about Deloitte refunding an AI-assisted report." },
      adoption: { level: "unknown", confidence: "low", why: "Seats announced; no usage numbers." },
      durability: { level: "medium", confidence: "medium", why: "An expansion of an earlier alliance, with follow-on programs." }
    },
    lesson: "Internal use at huge scale is a credible proof point for a services partner, and a certification gives the partner's people a reason to stay invested.",
    sources: [
      "https://www.anthropic.com/news/deloitte-anthropic-partnership",
      "https://www.deloitte.com/us/en/about/press-room/deloitte-and-anthropic-launch-certification-program.html",
      "https://techcrunch.com/2025/10/06/deloitte-goes-all-in-on-ai-despite-having-to-issue-a-hefty-refund-for-use-of-ai"
    ]
  },
  {
    id: "accenture-anthropic",
    lab: "Anthropic", partner: "Accenture", date: "2025-12-09",
    type: "services",
    hook: "A dedicated business group to move clients from pilots to production.",
    assets: ["Anthropic news post", "Accenture newsroom release", "Training program", "Center of Excellence"],
    sequence: "Expanded an existing partnership into a named business group with about 30,000 professionals trained and coding tools for tens of thousands of developers.",
    results: { usage: "unknown", later: "unknown" },
    scores: {
      attention: { level: "medium", confidence: "medium", why: "Business press coverage." },
      adoption: { level: "unknown", confidence: "low", why: "No usage numbers published." },
      durability: { level: "medium", confidence: "medium", why: "Itself an expansion; three-year term confirmed." }
    },
    lesson: "Naming a dedicated group gave buyers a specific team to call, not just an alliance.",
    sources: [
      "https://www.anthropic.com/news/anthropic-accenture-partnership",
      "https://newsroom.accenture.com/news/2025/accenture-and-anthropic-launch-multi-year-partnership-to-drive-enterprise-ai-innovation-and-value-across-industries",
      "https://techcrunch.com/2025/12/09/anthropic-and-accenture-sign-multi-year-ai-strategic-partnership"
    ]
  },
  {
    id: "accenture-openai",
    lab: "OpenAI", partner: "Accenture", date: "2025-12-01",
    type: "services",
    hook: "Tens of thousands of Accenture professionals on ChatGPT Enterprise, plus a flagship client program.",
    assets: ["OpenAI blog post with key-takeaway bullets", "Executive quotes", "Certification program", "List of joint clients"],
    sequence: "Single announcement led by OpenAI's channels.",
    results: { usage: "unknown", later: "unknown" },
    scores: {
      attention: { level: "medium", confidence: "low", why: "Coverage was mostly the companies' own channels." },
      adoption: { level: "unknown", confidence: "low", why: "No usage numbers published." },
      durability: { level: "unknown", confidence: "low", why: "No follow-on announcement found." }
    },
    lesson: "Without a distinct hook, a services alliance reads like every other one that month.",
    sources: ["https://openai.com/index/accenture-partnership/"]
  }
];

// Names the plan must never mention unless one of them is a brand in the pairing.
const NAMES = [
  "Microsoft 365 Copilot", "Copilot Cowork", "Copilot Studio", "Researcher agent", "Alexa+", "Alexa", "Apple Intelligence",
  "Siri", "Mattel", "Barbie", "Apps SDK", "Instant Checkout",
  "Agentic Commerce Protocol", "Agentic Storefronts", "Sparky", "Etsy", "Shopify", "Stripe", "Walmart", "Snowflake",
  "Snowflake Intelligence", "Databricks", "Azure", "Foundry", "NVIDIA", "Bedrock", "gpt-oss", "Deloitte", "Accenture",
  "Booking.com", "Canva", "Coursera", "Figma", "Expedia", "Spotify", "Zillow", "Notion", "Intercom", "Simon Data",
  "Microsoft", "Amazon", "AWS", "Apple"
];

module.exports = { LAUNCHES, NAMES };
