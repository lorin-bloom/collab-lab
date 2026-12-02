// Holidays, observances and cultural moments near a launch date.
// Every date here is fixed, computed by rule, or taken from published calendars.
// Mostly US and global. Moon-dependent dates are marked approximate.

const FIXED = [
  // [month, day, name, kind, region, themes, note]
  [1, 1, "New Year's Day", "holiday", "Global", ["fresh start", "goals"], "Press and offices are quiet."],
  [1, 28, "Data Privacy Day", "observance", "Global", ["privacy", "data", "security", "trust"]],
  [2, 2, "Groundhog Day", "social", "US", ["weather", "humor"]],
  [2, 14, "Valentine's Day", "social", "Global", ["love", "relationships", "gifting", "retail"]],
  [3, 8, "International Women's Day", "observance", "Global", ["women", "equity", "leadership"]],
  [3, 14, "Pi Day", "social", "Global", ["math", "science", "education", "food"]],
  [3, 17, "St. Patrick's Day", "social", "US, Ireland", ["celebration", "food", "drink"]],
  [3, 20, "International Day of Happiness", "observance", "Global (UN)", ["wellbeing", "happiness"]],
  [4, 1, "April Fools' Day", "social", "Global", ["humor", "stunts"], "Real announcements get mistaken for jokes. Avoid launching on it."],
  [4, 7, "World Health Day", "observance", "Global (WHO)", ["health", "wellbeing", "medicine"]],
  [4, 15, "US Tax Day (usually)", "deadline", "US", ["money", "finance", "small business"], "Moves when it falls on a weekend or holiday."],
  [4, 22, "Earth Day", "observance", "Global", ["environment", "outdoors", "sustainability", "climate"]],
  [4, 23, "World Book Day", "observance", "Global (UNESCO)", ["reading", "books", "education", "writing"]],
  [5, 4, "Star Wars Day", "social", "Global", ["fandom", "pop culture", "tech", "film"]],
  [6, 5, "World Environment Day", "observance", "Global (UN)", ["environment", "sustainability", "climate"]],
  [6, 19, "Juneteenth", "holiday", "US", ["freedom", "Black history", "community"]],
  [6, 21, "International Day of Yoga", "observance", "Global (UN)", ["fitness", "wellbeing", "mindfulness"]],
  [7, 4, "Independence Day", "holiday", "US", ["celebration", "summer", "travel"], "US press and offices are quiet that week."],
  [7, 17, "World Emoji Day", "social", "Global", ["messaging", "social media", "communication"]],
  [8, 12, "International Youth Day", "observance", "Global (UN)", ["youth", "students", "education", "careers"]],
  [8, 19, "World Photography Day", "social", "Global", ["photography", "creativity", "design", "visual"]],
  [9, 22, "World Car Free Day", "observance", "Global", ["cycling", "transport", "cities", "environment"]],
  [10, 1, "International Coffee Day", "social", "Global", ["coffee", "food", "work"]],
  [10, 10, "World Mental Health Day", "observance", "Global (WHO)", ["mental health", "wellbeing", "health"]],
  [10, 16, "World Food Day", "observance", "Global (FAO)", ["food", "agriculture", "hunger", "cooking"]],
  [10, 31, "Halloween", "social", "US and others", ["costumes", "candy", "humor", "family"]],
  [11, 11, "Singles' Day (11.11)", "commerce", "China and Asia", ["shopping", "retail", "ecommerce", "deals"], "The largest online shopping day in the world."],
  [11, 11, "Veterans Day", "holiday", "US", ["service", "veterans"]],
  [11, 13, "World Kindness Day", "observance", "Global", ["kindness", "community"]],
  [12, 24, "Christmas Eve", "holiday", "Global", ["family", "gifting"], "Avoid launching from mid-December to early January; press is quiet."],
  [12, 25, "Christmas Day", "holiday", "Global", ["family", "gifting"], "Avoid launching from mid-December to early January; press is quiet."],
  [12, 31, "New Year's Eve", "holiday", "Global", ["celebration", "reflection", "goals"]]
];

// Moon-dependent dates from published interfaith calendars.
const LUNAR = {
  "Lunar New Year": { kind: "cultural", region: "East and Southeast Asia, global diaspora", themes: ["family", "celebration", "gifting", "new beginnings"], dates: { 2026: "2026-02-17", 2027: "2027-02-06", 2028: "2028-01-26" } },
  "Diwali": { kind: "cultural", region: "India, global diaspora", themes: ["light", "family", "celebration", "gifting", "shopping"], dates: { 2026: "2026-11-08", 2027: "2027-10-29", 2028: "2028-10-17" } },
  "Eid al-Fitr (approximate)": { kind: "cultural", region: "Global", themes: ["family", "celebration", "food", "gifting"], dates: { 2026: "2026-03-20", 2027: "2027-03-10", 2028: "2028-02-27" }, note: "Depends on moon sighting and can move by a day." }
};

const MONTHS = [
  // [month, name, region, themes, note]
  [1, "New Year's resolution season", "Global", ["fitness", "learning", "habits", "money", "health"]],
  [2, "Black History Month", "US, Canada", ["Black history", "culture", "community"]],
  [3, "Women's History Month", "US, UK", ["women", "history", "leadership"]],
  [4, "Earth Month", "Global", ["environment", "sustainability", "outdoors"]],
  [5, "Mental Health Awareness Month", "US", ["mental health", "wellbeing"]],
  [5, "Asian American, Native Hawaiian, and Pacific Islander Heritage Month", "US", ["culture", "community", "history"]],
  [6, "Pride Month", "US and others", ["LGBTQ+", "community", "identity"]],
  [8, "Back to school", "US", ["students", "teachers", "education", "parents"]],
  [10, "Cybersecurity Awareness Month", "US, EU", ["security", "privacy", "trust", "safety"]],
  [10, "Breast Cancer Awareness Month", "Global", ["health", "medicine", "research"]],
  [11, "Native American Heritage Month", "US", ["culture", "history", "community"]],
  [12, "Holiday season", "Global", ["gifting", "family", "shopping", "reflection"], "Press slows from mid-December."]
];

const iso = d => d.toISOString().slice(0, 10);
const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
function nthWeekday(y, m, weekday, n) { // weekday 0=Sun; n=1..5, or -1 for last
  if (n === -1) { const last = utc(y, m + 1, 0); return utc(y, m, last.getUTCDate() - ((last.getUTCDay() - weekday + 7) % 7)); }
  const first = utc(y, m, 1); return utc(y, m, 1 + ((weekday - first.getUTCDay() + 7) % 7) + (n - 1) * 7);
}
function easter(y) { // Anonymous Gregorian algorithm
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return utc(y, month, day);
}
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

function computed(y) {
  const thanks = nthWeekday(y, 11, 4, 4);
  const m = (date, name, kind, region, themes, note) => ({ date: iso(date), name, kind, region, themes, note });
  return [
    m(nthWeekday(y, 1, 1, 3), "Martin Luther King Jr. Day", "holiday", "US", ["civil rights", "service", "community"]),
    m(nthWeekday(y, 2, 2, 2), "Safer Internet Day", "observance", "Global", ["online safety", "kids", "trust", "privacy"]),
    m(nthWeekday(y, 2, 0, 2), "Super Bowl Sunday (expected)", "cultural", "US", ["sports", "advertising", "pop culture"], "The biggest US ad moment. Launches compete with the noise that week."),
    m(nthWeekday(y, 2, 1, 3), "Presidents' Day", "holiday", "US", ["retail", "deals"]),
    m(nthWeekday(y, 3, 0, 2), "Daylight saving time starts", "seasonal", "US", ["outdoors", "evenings", "fitness", "routines"], "Clocks go forward; evenings get lighter."),
    m(easter(y), "Easter", "holiday", "Global", ["family", "spring", "food"]),
    m(nthWeekday(y, 5, 5, 3), "Bike to Work Day (usually)", "observance", "US", ["cycling", "commuting", "fitness", "environment"]),
    m(nthWeekday(y, 5, 0, 2), "Mother's Day", "social", "US and others", ["family", "parents", "gifting"]),
    m(nthWeekday(y, 5, 1, -1), "Memorial Day", "holiday", "US", ["summer", "travel", "remembrance"], "Start of US summer; long weekend."),
    m(nthWeekday(y, 6, 3, 1), "Global Running Day", "social", "Global", ["running", "fitness", "community", "health"]),
    m(nthWeekday(y, 6, 0, 3), "Father's Day", "social", "US and others", ["family", "parents", "gifting"]),
    m(nthWeekday(y, 9, 1, 1), "Labor Day", "holiday", "US", ["work", "end of summer", "retail"], "Long weekend; the week after is a strong US launch window."),
    m(nthWeekday(y, 11, 0, 1), "Daylight saving time ends", "seasonal", "US", ["evenings", "routines", "wellbeing"]),
    m(thanks, "Thanksgiving", "holiday", "US", ["family", "gratitude", "food"], "US press is quiet all week."),
    m(addDays(thanks, 1), "Black Friday", "commerce", "US and global", ["shopping", "retail", "deals", "ecommerce"]),
    m(addDays(thanks, 2), "Small Business Saturday", "commerce", "US", ["small business", "local", "shopping"]),
    m(addDays(thanks, 4), "Cyber Monday", "commerce", "US and global", ["ecommerce", "shopping", "deals", "tech"]),
    m(addDays(thanks, 5), "Giving Tuesday", "social", "Global", ["giving", "nonprofits", "community"])
  ];
}

function allFor(y) {
  const list = FIXED.map(([mo, d, name, kind, region, themes, note]) => ({ date: iso(utc(y, mo, d)), name, kind, region, themes, note }));
  Object.entries(LUNAR).forEach(([name, v]) => { if (v.dates[y]) list.push({ date: v.dates[y], name, kind: v.kind, region: v.region, themes: v.themes, note: v.note }); });
  return list.concat(computed(y));
}

// Moments within `days` either side of the launch date, plus the awareness months the window touches.
function momentsNear(launchIso, days = 21) {
  const launch = new Date(launchIso + "T00:00:00Z");
  if (isNaN(launch)) return { window: null, moments: [], months: [] };
  const from = addDays(launch, -days), to = addDays(launch, days);
  const years = [...new Set([from.getUTCFullYear(), launch.getUTCFullYear(), to.getUTCFullYear()])];
  const moments = years.flatMap(allFor)
    .map(x => ({ ...x, offset: Math.round((new Date(x.date + "T00:00:00Z") - launch) / 86400000) }))
    .filter(x => Math.abs(x.offset) <= days)
    .sort((a, b) => a.offset - b.offset);
  const monthsTouched = new Set([from.getUTCMonth() + 1, launch.getUTCMonth() + 1, to.getUTCMonth() + 1]);
  const months = MONTHS.filter(([mo]) => monthsTouched.has(mo)).map(([mo, name, region, themes, note]) => ({ month: mo, name, region, themes, note, inLaunchMonth: mo === launch.getUTCMonth() + 1 }));
  return { window: { from: iso(from), to: iso(to), days }, moments, months };
}

module.exports = { momentsNear };
