// Points git at the committed hooks in .githooks/ and at the blame ignore list. Runs on npm install; does nothing
// outside a git checkout.
import { execFileSync } from "node:child_process";

const git = (...args) => execFileSync("git", args, { stdio: "ignore" });

try {
  git("rev-parse", "--is-inside-work-tree");
  git("config", "core.hooksPath", ".githooks");
  git("config", "blame.ignoreRevsFile", ".git-blame-ignore-revs");
} catch {
  // Not a git checkout (a deploy build): there is nothing to set up.
}
