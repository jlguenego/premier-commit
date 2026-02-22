# premier-commit

A simple and fast command-line interface (CLI) utility to find the date of the very first (oldest) commit of a Git repository, analyzing all branches.

## Features

- Works with **local paths** or **remote URLs** (HTTPS, SSH).
- Analyzes **all branches** to find the true first commit.
- Uses optimized cloning (`--bare --filter=blob:none`) for remote repositories to be as fast as possible.
- Requires no global installation when used with `npx`.

## Usage

You can run the tool directly via `npx` without installing it:

```bash
npx premier-commit <url-or-path-git-repo>
```

### Examples

With a remote URL (GitHub, GitLab, etc.):

```bash
npx premier-commit https://github.com/facebook/react.git
```

With a local path:

```bash
npx premier-commit ./my-local-project
```

## Prerequisites

- [Node.js](https://nodejs.org/) (version 14 or higher recommended)
- [Git](https://git-scm.com/) installed and accessible in your PATH.

## License

MIT
