This project generates a valid YouTube poToken by fetching an embed page's visitorData and running the player JavaScript in a headless DOM.

Quick summary (big picture)
- Entry: `index.js` exports `generate()` which does: `fetchVisitorData()` -> `createTask(visitorData)` -> `task.start()` and returns `{ visitorData, poToken }`.
- Fetch: `lib/workflow.js` downloads the YouTube embed HTML and extracts `visitorData` using a regex.
- Execution: `lib/task.js` creates a JSDOM instance with `vendor/index.html` and runs YouTube's `base.js` (from `vendor/base.js`) with a small injection (`lib/inject.js`) to capture `poToken` via `window.onPoToken`.
- Concurrency: `examples/multi-thread.js` uses `worker_threads` to race multiple workers — the first successful worker signals others to stop.

Why these choices matter
- JSDOM + runScripts dangerously: the library executes large, real YouTube player code in-process instead of remote execution. Changes to `vendor/base.js` or the page structure will often require small updates to the injection point in `lib/task.js`.
- Injection pattern: `task.start()` replaces the trailing player invocation with `;${baseAppendContent};${matched}` so the injection runs in the same scope as the player code. See the `.replace(/}\s*\)\(_yt_player\);\s*$/, ...)` call in `lib/task.js`.
- poToken detection: code expects a poToken of length 164 and loops until it gets one. This is an explicit project assumption used in `lib/task.js`.

Files to read first
- `index.js` — high-level API
- `bin/cli.mjs` — CLI bootstrap (uses `global-agent/bootstrap.js` and sets HTTPS proxy)
- `lib/workflow.js`, `lib/task.js`, `lib/inject.js`, `lib/utils.js` — core logic
- `vendor/index.html`, `vendor/base.js` — payload executed inside JSDOM
- `examples/one-shot.js`, `examples/multi-thread.js` — runnable examples showing intended workflows

Run / debug
- Node engine: project declares `node >= 18` in `package.json`. Use Node 18+.
- One-shot local run (no install):
  - node ./examples/one-shot.js
  - Output prints a JS object (visitorData + poToken) or throws via `lib/utils.formatError`.
- CLI (sets proxy support via global-agent):
  - HTTPS_PROXY="http://...:port" node ./bin/cli.mjs
  - The CLI sets `global.GLOBAL_AGENT.HTTPS_PROXY ||= process.env.HTTPS_PROXY` before calling `generate()`.
- Multi-thread test:
  - node ./examples/multi-thread.js
  - This spawns workers (uses `os.cpus().length - 1`) and races them; first successful worker posts result and stops others.

Conventions & patterns to follow when editing
- Module style: most of the repo uses CommonJS (`require/module.exports`) but the CLI is ESM (`.mjs`, `import`). Keep that split — do not convert files to ESM unless you update package.json `type` or add dual entry points.
- Injection safety: `vendor/base.js` is effectively third-party code. Edits should be limited to `lib/inject.js` and the small string-replace in `lib/task.js` unless you intentionally want to track upstream changes.
- Error handling style: `lib/utils.formatError(err)` returns `err.message || err.toString()` — error messages are normalized through this helper in CLI and worker logs.
- Length-based validation: the code validates `poToken.length === 164` — this is a business rule embedded in `lib/task.js`; changing it affects success conditions across examples.

Integration points & external deps
- External modules: `jsdom` (executes player JS), `global-agent` (proxy support). Declared in `package.json`.
- Network: `lib/utils.download` performs plain HTTPS GETs with custom headers defined in `lib/consts.js`. Any change to headers or the `url` will change the downloaded HTML and may break visitorData extraction.

When to update the instructions
- If YouTube changes the shape of `vendor/index.html` / `base.js` so the injection fails to run or `visitorData` cannot be extracted, update `lib/inject.js` and the regex used in `lib/task.js`.
- If the required `poToken` length changes, update the check in `lib/task.js` and all examples that rely on that rule.

Examples for common tasks
- Add verbose logging while debugging the injection: add `virtualConsole` listeners in `lib/task.js` or temporarily console.log `window` values inside `lib/inject.js` (remember vendor code is large; keep logs constrained).
- Test fetch-only step: run a tiny script that imports `lib/workflow.js` and `lib/utils.js` to validate `fetchVisitorData()` still finds `visitorData` in the embed HTML.

If anything in this doc is unclear or you'd like more or fewer details (e.g., a short dev checklist, test harness, or guidance for hermetic CI runs), tell me which areas to expand and I will update the file.

Quick start — minimal typing

- Install dependencies (Node 18+):
  - npm install
- Fetch visitorData only (fast, useful to validate network/headers):
  - npm run fetch
- Run the one-shot generator (prints { visitorData, poToken }):
  - npm start
- Run multi-worker race (uses CPU cores):
  - npm run multi
- Run the packaged CLI (honors HTTPS_PROXY):
  - npm run cli

Notes:
- If you need a proxy, set `HTTPS_PROXY` in your environment before calling `npm run cli` or `npm start`.
- CI uses `npm run ci-check` (runs the fetch-only script). See `.github/workflows/ci.yml`.
