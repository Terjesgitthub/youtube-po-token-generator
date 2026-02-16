
# Home Assistant — add-on integration notes

Goal: run the webhook runner reliably on Home Assistant OS (Home Assistant Green) using a Home Assistant add-on. The add-on runs the same `scripts/webhook-runner.js` server and can mirror outputs into Home Assistant's `/config/www/ai-tools` so the files are available under `/local/ai-tools/`.

Overview
--------

- This repository contains an example add-on in `addons/po-token-runner`.
- The add-on exposes a web endpoint (default port 3000) with the same endpoints as the standalone webhook:
  - POST /generate — header-based auth is the recommended method (send `x-api-key: <your secret>`). The query parameter `?secret=...` is supported for manual testing only.
  - GET /status
  - GET /latest
- The add-on has configuration options (set in the add-on UI):
  - `webhook_secret` (string, required): shared secret used to authenticate requests (do NOT commit this anywhere)
  - `port` (int, default 3000): port the server listens on inside the container and mapped to the host
  - `ha_www_dir` (string, default `/config/www/ai-tools`): where to mirror `latest_result.json` and `status.txt` so HA can serve them from `/local/ai-tools/`

Install (local repo or git-based add-on repository)
-------------------------------------------------

1. Add this repository (or your fork) as an add-on repository in Supervisor > Add-on Store > Repositories (use the git URL).
2. Install the "PoToken Runner" add-on from the list.
3. In the add-on configuration set `webhook_secret` to a strong token, optionally adjust `port` and confirm `ha_www_dir` is `/config/www/ai-tools`.
4. Start the add-on.

How the add-on mirrors outputs
------------------------------

When the add-on runs it will export the following environment variables from the add-on options and pass them to the Node process. The running webhook process will write two files into the configured `ha_www_dir`:

- `latest_result.json` — the last successful generator output: `{ visitorData, poToken }`
- `status.txt` — a short status text such as `running`, `ok <timestamp>`, or an error message

These files will be visible in Home Assistant at `/local/ai-tools/latest_result.json` and `/local/ai-tools/status.txt` (assuming `ha_www_dir` is the default `/config/www/ai-tools`).

Example add-on options (placeholders — do not commit secrets):

```
webhook_secret: "REPLACE_WITH_STRONG_SECRET"
port: 3000
ha_www_dir: "/config/www/ai-tools"
```

Example Home Assistant `rest_command` and usage
---------------------------------------------

Exact URL to call from Home Assistant (recommended):

- POST: `http://<HOME_ASSISTANT_IP>:3000/generate` with header `x-api-key: <your add-on secret>`
- GET status: `http://<HOME_ASSISTANT_IP>:3000/status` with header `x-api-key: <your add-on secret>`

The `home-assistant/examples/ai_tools.yaml` file in this repo contains a ready-to-edit example that uses header-based authentication.

Security notes
--------------

- Never commit the `webhook_secret` to git. Use the add-on UI to store it in the add-on options.
- Limit access to the add-on endpoint by keeping the secret secret and by not exposing the HA host to untrusted networks.

