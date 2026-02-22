#!/usr/bin/env node

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const args = process.argv.slice(2);

if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  console.log(`
Usage:
  npx premier-commit <url-or-path-git-repo>

Examples:
  npx premier-commit https://github.com/facebook/react.git
  npx premier-commit ./my-local-project
  `);
  process.exit(0);
}

const target = args[0];

function isUrl(str) {
  return /^(https?:\/\/|git@)/.test(str) || str.endsWith(".git");
}

function getOldestCommitDate(repoPath) {
  try {
    // Get all root commits (without parents) on all branches
    const rootCommitsOutput = execSync("git rev-list --max-parents=0 --all", {
      cwd: repoPath,
      encoding: "utf-8"
    });
    const rootCommits = rootCommitsOutput.trim().split("\n").filter(Boolean);

    if (rootCommits.length === 0) {
      console.error("❌ No commits found in this repository.");
      process.exit(1);
    }

    let oldestDateStr = null;
    let oldestDateMs = Infinity;

    for (const commit of rootCommits) {
      // Get the commit date in strict ISO 8601 format (%cI)
      const dateStr = execSync(`git show -s --format="%cI" ${commit}`, {
        cwd: repoPath,
        encoding: "utf-8"
      }).trim();
      const dateMs = new Date(dateStr).getTime();

      if (dateMs < oldestDateMs) {
        oldestDateMs = dateMs;
        oldestDateStr = dateStr;
      }
    }

    return oldestDateStr;
  } catch (error) {
    console.error("❌ Error analyzing Git repository:", error.message);
    process.exit(1);
  }
}

function main() {
  let repoPath = target;
  let isTemp = false;

  try {
    // Check if git is installed
    execSync("git --version", { stdio: "ignore" });
  } catch (e) {
    console.error("❌ Error: Git is not installed or not in the PATH.");
    process.exit(1);
  }

  if (isUrl(target)) {
    isTemp = true;
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "premier-commit-"));
    repoPath = tempDir;

    console.log(`⏳ Cloning remote repository ${target}...`);
    try {
      // Bare and blobless clone to be as fast as possible
      execSync(`git clone --bare --filter=blob:none ${target} .`, {
        cwd: repoPath,
        stdio: "ignore"
      });
    } catch (e) {
      console.error(
        "❌ Error cloning repository. Check the URL or your access rights."
      );
      fs.rmSync(repoPath, { recursive: true, force: true });
      process.exit(1);
    }
  } else {
    repoPath = path.resolve(target);
    if (!fs.existsSync(repoPath)) {
      console.error(`❌ Error: Local path "${repoPath}" does not exist.`);
      process.exit(1);
    }

    // Check if it's a valid git repository
    try {
      execSync("git rev-parse --is-inside-work-tree", {
        cwd: repoPath,
        stdio: "ignore"
      });
    } catch (e) {
      console.error(
        `❌ Error: Path "${repoPath}" is not a valid Git repository.`
      );
      process.exit(1);
    }
  }

  const oldestDate = getOldestCommitDate(repoPath);
  console.log(`\n✅ First commit date: \x1b[32m${oldestDate}\x1b[0m\n`);

  if (isTemp) {
    // Cleanup temporary directory
    try {
      fs.rmSync(repoPath, { recursive: true, force: true });
    } catch (e) {
      // Ignore deletion errors
    }
  }
}

main();
