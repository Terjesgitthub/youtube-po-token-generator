
# AI agent & repo notes — quick

Purpose: make the repo automation-first and easy for an AI assistant to work with.

Where to look for key logic:

- `index.js` — high-level API (`generate()`)
- `lib/workflow.js` — fetch visitorData
- `lib/task.js` — JSDOM + injection (sensitive)
- `vendor/` — pre-downloaded YouTube payloads

Conventions:

- Keep CommonJS for library files; the CLI is ESM (`.mjs`).
- Do not modify `vendor/base.js` unless you know the injection points; prefer editing `lib/inject.js`.

If you want automated PRs or GitHub Actions that run maintenance tasks, I can add them once you confirm acceptable scopes and tokens.
# Replace with your chosen folder and GitHub repo
WORKDIR="$HOME/po-addon-git"
ZIP_PATH="/Users/TomrerTerje/Documents/GitHub/youtube-po-token-generator/addon-po-token-runner-full.zip"

mkdir -p "$WORKDIR"
cd "$WORKDIR"
unzip "$ZIP_PATH"   # creates po-token-runner/ folder

# Initialize git, create repo locally
git init
git add po-token-runner
git commit -m "Add PoToken Runner add-on"

# Create GitHub repo and push (replace YOUR_USERNAME and repo name)
# Option A: use SSH remote (you must have SSH keys set up)
git remote add origin git@github.com:YOUR_USERNAME/ha-addons.git
git branch -M main
git push -u origin main