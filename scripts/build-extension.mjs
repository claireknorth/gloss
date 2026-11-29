import { build } from "esbuild";
import { cpSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "extension", "dist");
mkdirSync(dist, { recursive: true });

await build({
  entryPoints: {
    content: join(root, "extension/src/content.ts"),
    background: join(root, "extension/src/background.ts"),
    popup: join(root, "extension/src/popup.ts"),
  },
  bundle: true,
  format: "iife",
  target: "chrome120",
  outdir: dist,
  legalComments: "none",
  loader: { ".css": "text" },
  logLevel: "info",
});

cpSync(join(root, "extension/manifest.json"), join(dist, "manifest.json"));
cpSync(join(root, "extension/popup.html"), join(dist, "popup.html"));
cpSync(join(root, "extension/popup.css"), join(dist, "popup.css"));
cpSync(join(root, "extension/mark.css"), join(dist, "mark.css"));
execFileSync("python3", [join(root, "scripts/make-icons.py")], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, GLOSS_PACK: "1" },
});
