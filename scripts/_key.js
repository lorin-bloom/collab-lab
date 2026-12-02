// Asks for the Anthropic API key without showing it, unless ANTHROPIC_API_KEY is already set.
// The key stays in this process's memory only: it is not written to disk or to shell history.

const readline = require("readline");

module.exports = function ensureKey() {
  if (process.env.ANTHROPIC_API_KEY) return Promise.resolve();
  if (!process.stdin.isTTY) {
    console.error("Set ANTHROPIC_API_KEY, or run this in a terminal so it can ask for the key.");
    process.exit(1);
  }
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.stdoutMuted = false;
    rl._writeToOutput = function (s) { if (!rl.stdoutMuted) rl.output.write(s); };
    rl.question("Paste your Anthropic API key and press Enter (it won't show): ", key => {
      rl.close();
      process.stdout.write("\n");
      process.env.ANTHROPIC_API_KEY = key.trim();
      resolve();
    });
    rl.stdoutMuted = true;
  });
};
