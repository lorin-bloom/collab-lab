// Strategy derived from the internal launch library (launches.js).
// This is what the model sees when it writes a plan. It is written in strategy
// terms only: no launch, company or product from the library is named here.

const PARTNER_TYPES = {
  model_in_product: {
    label: "Model inside their product",
    sub: "Our model powers a feature in their product",
    plays: [
      ["Opt-in first, then default", "Launch to an early-access or opt-in group the partner already runs, then widen. The best launches in this type went deeper within months because the first step carried no risk for the partner."],
      ["Show real tasks, live", "Demo complete jobs a user recognizes, end to end, in the partner's own product. A live task beats a capability list."],
      ["Own a visible moment", "Make sure the model partner is visible at a specific moment in the experience. Unbranded hand-offs gave reach but no loyalty, and the slot was later opened to rivals."],
      ["Lead with the audience's biggest worry", "Name the main concern (safety, privacy, kids, accuracy) and answer it on launch day. Launches that skipped this let critics write the story."],
      ["Plan the deeper second step", "Agree before launch what the expansion would be if it works, so the follow-up is a product moment, not just a renewal."]
    ]
  },
  product_in_ours: {
    label: "Their product inside ours",
    sub: "Their app or tool works inside our product (apps, MCP)",
    plays: [
      ["One job per partner", "Show each partner doing one specific, useful job inside our product (a brief becomes a post, a design becomes code). That made the value obvious without a big event."],
      ["Live demo with a famous app", "A recognizable app doing a real task on stage explains the whole idea in seconds."],
      ["Share usage back", "Give the partner usage data after launch. Where partners got no numbers, momentum faded."],
      ["A place to be found", "Give the integration a permanent, browsable home in the product so it keeps getting discovered after launch day."],
      ["Partner announces in its own voice", "The partner posts to its own users about the job its users now get done, the same morning."]
    ]
  },
  distribution: {
    label: "Distribution / cloud",
    sub: "Our model sold through their platform or cloud",
    plays: [
      ["Launch with usage in hand", "Announce once real customers are already using it, and say how much. Usage, a benchmark and named customers made a big headline credible."],
      ["A claim only this pair can make", "Find a true 'first' or 'only'. Access alone is easy to copy, and partners matched it with a rival within months."],
      ["Start the same day", "Ship a quickstart, template or notebook so a customer can try it on launch day."],
      ["Tie it to a deeper commitment", "Pair the distribution news with something that shows both sides are invested (co-built product, joint go-to-market). That signalled durability."],
      ["Customer voice over executive voice", "Lead with a customer saying what they can now do, then the executives."]
    ]
  },
  commerce: {
    label: "Commerce",
    sub: "Shopping, checkout, catalog, payments",
    plays: [
      ["Keep the merchant in charge of the moment that matters", "Let the merchant keep its own checkout, customer relationship and brand experience. Launches that moved the purchase off the merchant's systems saw weaker conversion and were rolled back."],
      ["Test before you scale", "Run a small, measured pilot before a big public number. The largest commerce announcements that skipped this were reversed within months."],
      ["Match the hook to the product", "Promise only what works on day one. A bold hook that outran the product hurt both brands."],
      ["Shoppers' trust first", "Say plainly how recommendations stay independent and how payments and data are handled."],
      ["Publish a conversion number", "Plan to share one honest performance number at 60 to 90 days, good or improving."]
    ]
  },
  services: {
    label: "Services",
    sub: "Consultancies and integrators that deploy us for clients",
    plays: [
      ["Use it ourselves first, at scale", "The partner's own internal use, at real scale, is the most credible proof for its clients."],
      ["Give their people something to own", "A certification, a named business group or a center of excellence gives the partner's staff a reason to stay invested."],
      ["A named team to call", "Clients respond to a specific group with a mandate, not a general alliance."],
      ["Pick an industry and go deep", "One regulated or hard industry with a concrete outcome beats a list of every sector."],
      ["Avoid the generic alliance post", "Many alliances land in the same month with the same words. Find a hook nobody else can claim."]
    ]
  }
};

// What the top-scoring launches had in common, and what the flops lacked.
// Used to grade every plan before it is shown.
const QUALITY_BAR = [
  ["Day-one proof", "On launch day there is something real to point to: usage, a result, a working product, a named customer, or the partner's own use at scale. Announcing a partnership before a product existed was the clearest failure pattern."],
  ["A demo of a real task", "Someone can watch the partnership do one recognizable job, end to end. The strongest launches showed, not told."],
  ["Sequencing", "Small and opt-in first, then wider, with the next step agreed in advance. The most durable partnerships expanded in steps; the flops went to the biggest audience before the experience was tested."],
  ["Launch size matches readiness", "The size of the announcement matches what is proven. Big claims without tested experiences were reversed within months."],
  ["Only this pair", "The hook is a claim only these two companies can make. Generic access or alliance launches were copied by rivals or forgotten."],
  ["The partner keeps its own experience", "The partner's brand and systems stay in charge of the moment its customers care about most."],
  ["Answer the biggest worry", "The audience's main concern is named and answered on day one."],
  ["Both sides gain", "Each company gets something it can count on, tied to how it makes money, and any overlap between them is named and handled. Partnerships where one side carried the cost and the other got the credit stalled after launch."],
  ["In their own words", "Both companies would recognize themselves: products described in their own vocabulary, copy in their own voice, and a launch that follows how each of them actually launches."],
  ["A second moment","There is a planned follow-up with results (usage, a conversion number, an expansion), so the story has somewhere to go."]
];

const LEVELS = ["Focused", "Bigger bet", "Ambitious"];

module.exports = { PARTNER_TYPES, QUALITY_BAR, LEVELS };
