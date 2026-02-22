#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const args = process.argv.slice(2);

if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  console.log(`
Utilisation :
  npx premier-commit <url-ou-path-repo-git>

Exemples :
  npx premier-commit https://github.com/facebook/react.git
  npx premier-commit ./mon-projet-local
  `);
  process.exit(0);
}

const target = args[0];

function isUrl(str) {
  return /^(https?:\/\/|git@)/.test(str) || str.endsWith('.git');
}

function getOldestCommitDate(repoPath) {
  try {
    // Récupérer tous les commits racines (sans parents) sur toutes les branches
    const rootCommitsOutput = execSync('git rev-list --max-parents=0 --all', { cwd: repoPath, encoding: 'utf-8' });
    const rootCommits = rootCommitsOutput.trim().split('\n').filter(Boolean);

    if (rootCommits.length === 0) {
      console.error('❌ Aucun commit trouvé dans ce dépôt.');
      process.exit(1);
    }

    let oldestDateStr = null;
    let oldestDateMs = Infinity;

    for (const commit of rootCommits) {
      // Récupérer la date du commit au format ISO 8601 strict (%cI)
      const dateStr = execSync(`git show -s --format="%cI" ${commit}`, { cwd: repoPath, encoding: 'utf-8' }).trim();
      const dateMs = new Date(dateStr).getTime();
      
      if (dateMs < oldestDateMs) {
        oldestDateMs = dateMs;
        oldestDateStr = dateStr;
      }
    }

    return oldestDateStr;
  } catch (error) {
    console.error('❌ Erreur lors de l\'analyse du dépôt Git:', error.message);
    process.exit(1);
  }
}

function main() {
  let repoPath = target;
  let isTemp = false;

  try {
    // Vérifier si git est installé
    execSync('git --version', { stdio: 'ignore' });
  } catch (e) {
    console.error('❌ Erreur: Git n\'est pas installé ou n\'est pas dans le PATH.');
    process.exit(1);
  }

  if (isUrl(target)) {
    isTemp = true;
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'premier-commit-'));
    repoPath = tempDir;
    
    console.log(`⏳ Clonage du dépôt distant ${target}...`);
    try {
      // Clonage bare et blobless pour être le plus rapide possible
      execSync(`git clone --bare --filter=blob:none ${target} .`, { cwd: repoPath, stdio: 'ignore' });
    } catch (e) {
      console.error('❌ Erreur lors du clonage du dépôt. Vérifiez l\'URL ou vos droits d\'accès.');
      fs.rmSync(repoPath, { recursive: true, force: true });
      process.exit(1);
    }
  } else {
    repoPath = path.resolve(target);
    if (!fs.existsSync(repoPath)) {
      console.error(`❌ Erreur: Le chemin local "${repoPath}" n'existe pas.`);
      process.exit(1);
    }
    
    // Vérifier si c'est bien un dépôt git
    try {
      execSync('git rev-parse --is-inside-work-tree', { cwd: repoPath, stdio: 'ignore' });
    } catch (e) {
      console.error(`❌ Erreur: Le chemin "${repoPath}" n'est pas un dépôt Git valide.`);
      process.exit(1);
    }
  }

  const oldestDate = getOldestCommitDate(repoPath);
  console.log(`\n✅ Date du premier commit : \x1b[32m${oldestDate}\x1b[0m\n`);

  if (isTemp) {
    // Nettoyage du dossier temporaire
    try {
      fs.rmSync(repoPath, { recursive: true, force: true });
    } catch (e) {
      // Ignorer les erreurs de suppression
    }
  }
}

main();
