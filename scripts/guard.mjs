// Grok PreToolUse hook. Active only in runs started by grok-assist (GROK_ASSIST=1).
import fs from "node:fs";
if (process.env.GROK_ASSIST !== "1") process.exit(0);

const GIT = /\bgit(?:\.exe)?["']?(?:\s+(?:-[cC]\s+(?:"[^"]*"|'[^']*'|\S+)|--?[^\s]+))*\s+(commit|push|merge|reset|rebase|checkout|switch|restore|stash|clean|tag|cherry-pick|revert|pull|am|update-ref|branch\s+-\S+)\b/i;
const DEPLOY = [
  /\b(ssh|scp|sftp|rsync|wrangler|vercel|gh)(\.exe|\.cmd)?\s/i,
  /\b(npm|pnpm|yarn|bun|composer)\s+(run\s+|run-script\s+)?\S*(deploy|release|publish|ship)\S*/i,
  /\bnpm\s+version\b/i, /--publish\b/i, /\bdeploy\S*\.(sh|ps1|mjs|js|cmd|bat)\b/i,
];
const MIGRATE = [
  /\bartisan\s+\S*(migrate|db:|schema:)/i, /\bdrizzle-kit\s+(push|migrate|drop)/i,
  /\bprisma\s+(migrate|db)\b/i,
  /\b(npm|pnpm|yarn|bun|composer)\s+(run\s+)?\S*(migrate|db:push|seed)\S*/i,
];
const ENV = /(^|[\s"'`\/\\=<>(:])\.env(?!\.example\b)(\.[\w-]+)?(?![\w-])/i;

function check(input) {
  const commands = [], paths = [];
  const walk = (v, key = "") => {
    if (typeof v === "string") {
      if (/command|cmd|script/i.test(key)) commands.push(v);
      else if (/path|file|target|glob|dir/i.test(key)) paths.push(v);
    } else if (v && typeof v === "object") for (const k in v) walk(v[k], Array.isArray(v) ? key : k);
  };
  walk(input);
  for (const c of commands) {
    if (GIT.test(c)) return "git write commands are reserved for the user";
    if (DEPLOY.some((r) => r.test(c))) return "deploy and remote commands are blocked";
    if (MIGRATE.some((r) => r.test(c))) return "database migrations are blocked";
    if (ENV.test(c)) return ".env files are off limits";
  }
  if (paths.some((p) => ENV.test(p))) return ".env files are off limits";
  return null;
}

let reason;
try {
  const e = JSON.parse(fs.readFileSync(0, "utf8"));
  let input = e.toolInput ?? e.tool_input ?? e;
  if (typeof input === "string") { try { input = JSON.parse(input); } catch { input = { command: input }; } }
  reason = check(input);
} catch { reason = "guard could not read the request"; }

if (reason) {
  try { fs.appendFileSync(process.env.GROK_ASSIST_LOG, `DENIED: ${reason}\n`); } catch {}
  process.stdout.write(JSON.stringify({ decision: "deny", reason: `grok-assist: ${reason}` }));
  process.exit(2);
}
