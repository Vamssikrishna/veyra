/**
 * Copies `.env.example` → `.env.local` so Next.js loads your variables (including Edge middleware).
 * Skips on Vercel/CI — use the host’s env configuration there.
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const src = path.join(root, ".env.example");
const dest = path.join(root, ".env.local");

if (process.env.VERCEL === "1" || process.env.CI === "true") {
  process.exit(0);
}

if (!fs.existsSync(src)) {
  console.warn("[sync-env] No .env.example found — skipping.");
  process.exit(0);
}

try {
  fs.copyFileSync(src, dest);
  console.log("[sync-env] Copied .env.example → .env.local");
} catch (e) {
  console.error("[sync-env] Failed:", e instanceof Error ? e.message : e);
  process.exit(1);
}
