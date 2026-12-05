// The code standards in one command: formatting, lint, types, game data, and dist/ matching src/.
// Usage: node tools/verify.mjs [--staged | --full | --fix]
//   (none)    check every tracked file                       npm run check
//   --staged  check the files staged for commit (the pre-commit hook)
//   --full    also build standalone.html and run the controller crawl   npm run check:full
//   --fix     format, apply lint fixes, prune the lint baseline, then check   npm run fix
import { execFileSync, execSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import * as prettier from "prettier";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const staged = args.has("--staged");
const full = args.has("--full");
const fix = args.has("--fix");

const failures = [];
const run = (label, command) => {
  process.stdout.write(`· ${label}\n`);
  try {
    execSync(command, { cwd: root, stdio: "inherit" });
  } catch {
    failures.push(label);
  }
};
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);

function filesOnDisk(dir = root) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === ".git" || entry.name === "node_modules") return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesOnDisk(path) : [relative(root, path)];
  });
}

function filesToCheck() {
  try {
    return staged ? git("diff", "--cached", "--name-only", "--diff-filter=ACMR") : git("ls-files");
  } catch {
    return filesOnDisk();
  }
}

const files = filesToCheck();

async function formatting() {
  process.stdout.write(`· formatting (${fix ? "writing" : "checking"} ${staged ? "staged" : "tracked"} files)\n`);
  const ignorePath = join(root, ".prettierignore");
  const unformatted = [];
  for (const file of files) {
    const path = join(root, file);
    if (!existsSync(path)) continue;
    const info = await prettier.getFileInfo(path, { ignorePath });
    if (info.ignored || !info.inferredParser) continue;
    const options = { ...(await prettier.resolveConfig(path)), filepath: path };
    const text = readFileSync(path, "utf8");
    if (fix) {
      const formatted = await prettier.format(text, options);
      if (formatted !== text) writeFileSync(path, formatted);
    } else if (!(await prettier.check(text, options))) {
      unformatted.push(file);
    }
  }
  if (unformatted.length) {
    console.error(`Not formatted (run npm run fix):\n  ${unformatted.join("\n  ")}`);
    failures.push("formatting");
  }
}

function distMatchesSrc() {
  process.stdout.write("· dist/ matches src/\n");
  const out = mkdtempSync(join(tmpdir(), "inn-dist-"));
  try {
    execSync(`npx tsc -p . --outDir ${JSON.stringify(out)}`, { cwd: root, stdio: "inherit" });
    const stale = [];
    const walk = (dir) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else {
          const rel = relative(out, path);
          const committed = join(root, "dist", rel);
          if (!existsSync(committed) || readFileSync(committed, "utf8") !== readFileSync(path, "utf8")) stale.push(rel);
        }
      }
    };
    walk(out);
    if (stale.length) {
      console.error(
        `dist/ is out of date with src/ (run node tools/build.mjs --no-bump):\n  ${stale.slice(0, 10).join("\n  ")}`,
      );
      failures.push("dist/ matches src/");
    }
  } catch {
    failures.push("dist/ matches src/");
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

await formatting();
if (fix) {
  run(
    "lint fixes",
    'npx eslint . --fix --rule "@typescript-eslint/no-unnecessary-condition: off" --pass-on-unpruned-suppressions',
  );
  run("lint baseline pruned", "npx eslint . --prune-suppressions");
}
run("lint", "npx eslint .");
run("types", "npx tsc -p . --noEmit");
run("game data", "node tools/gamedata.mjs");
distMatchesSrc();
if (full) {
  run("build", "node tools/build.mjs --no-bump");
  run("controller crawl", "node tools/check/crawl.mjs");
}

if (failures.length) {
  console.error(`\nFAILED: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("\nAll standards checks passed.");
