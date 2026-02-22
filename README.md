# premier-commit

Un utilitaire en ligne de commande (CLI) simple et rapide pour trouver la date du tout premier commit (le plus ancien) d'un dépôt Git, en analysant l'ensemble des branches.

## Fonctionnalités

- Fonctionne avec des **chemins locaux** ou des **URLs distantes** (HTTPS, SSH).
- Analyse **toutes les branches** pour trouver le véritable premier commit.
- Utilise un clonage optimisé (`--bare --filter=blob:none`) pour les dépôts distants afin d'être le plus rapide possible.
- Ne nécessite aucune installation globale si utilisé avec `npx`.

## Utilisation

Vous pouvez exécuter l'outil directement via `npx` sans l'installer :

```bash
npx premier-commit <url-ou-path-repo-git>
```

### Exemples

Avec une URL distante (GitHub, GitLab, etc.) :
```bash
npx premier-commit https://github.com/facebook/react.git
```

Avec un chemin local :
```bash
npx premier-commit ./mon-projet-local
```

## Prérequis

- [Node.js](https://nodejs.org/) (version 14 ou supérieure recommandée)
- [Git](https://git-scm.com/) installé et accessible dans votre PATH.

## Licence

MIT
