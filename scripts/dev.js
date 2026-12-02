// Local server: serves the site and runs the API functions the way Vercel does.
// Usage: node scripts/dev.js   (asks for your API key, then open http://localhost:3000)

const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const PORT = Number(process.env.PORT || 3000);
const ensureKey = require("./_key");
let API;
const TYPES = { ".html": "text/html", ".json": "application/json", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };

// Usage: node scripts/dev.js [--test]   (--test writes plans with Claude Haiku 5.5 for a few cents)
if (process.argv.includes("--test")) process.env.PLAN_TEST = "1";

ensureKey().then(() => {
API = { "/api/plan": require("../api/plan.js"), "/api/brief": require("../api/brief.js") };
http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const fn = API[url.pathname];
  if (fn) {
    let raw = "";
    req.on("data", c => { raw += c; });
    req.on("end", () => {
      try { req.body = raw ? JSON.parse(raw) : {}; } catch (e) { req.body = raw; }
      res.status = c => { res.statusCode = c; return res; };
      res.json = o => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); };
      Promise.resolve(fn(req, res)).catch(e => { console.error(e); res.status(500).json({ error: "Server error." }); });
    });
    return;
  }
  if (url.pathname === "/anthropic") url.pathname = "/share/anthropic-snowflake/index.html";
  if (url.pathname.startsWith("/api/")) { res.statusCode = 404; res.end("Not found"); return; }
  let file = path.join(root, decodeURIComponent(url.pathname));
  if (!file.startsWith(root)) { res.statusCode = 403; res.end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  fs.readFile(file, (err, data) => {
    if (err) { res.statusCode = 404; res.end("Not found"); return; }
    res.setHeader("Content-Type", TYPES[path.extname(file)] || "application/octet-stream");
    res.end(data);
  });
}).listen(PORT, () => {
  console.log(`Collab Lab on http://localhost:${PORT}`);
  if (process.env.PLAN_TEST) console.log("Test mode: plans use Claude Haiku 5.5 and cost a few cents each.");
});
});
