# PoToken Runner — Home Assistant Add-on

This folder contains a minimal Home Assistant add-on package for the PoToken webhook runner. Use it to create a git repository that Supervisor can use as an add-on repository.

Files included

- `config.json` — add-on manifest (options: `webhook_secret`, `port`, `ha_www_dir`)
- `Dockerfile` — image build (based on `node:18-alpine`)
- `run.sh` — add-on entrypoint (reads `/data/options.json` and starts `node ./scripts/webhook-runner.js`)

How to publish (quick)

1. Create a new GitHub repository (public or private) called e.g. `ha-addons` or `po-token-runner-addon`.

2. In your local clone, create a folder at the repository root named `po-token-runner` and copy the files from this folder into it. You must also copy `scripts/`, `package.json`, and `package-lock.json` from the main project root into that folder so the add-on has the code it needs.

3. Commit and push.

Example layout on GitHub (repository root):

```text
po-token-runner/  <-- this folder (config.json, Dockerfile, run.sh, scripts/, package.json ...)
```

Add the repository to Home Assistant Supervisor

1. Open Home Assistant > Supervisor > Add-on Store > Repositories and add the git URL for the repository you created.

1. Find and install the "PoToken Runner" add-on.

1. In the add-on options set:

```yaml
webhook_secret: "REPLACE_WITH_STRONG_SECRET"
port: 3000
ha_www_dir: "/config/www/ai-tools"
```

1. Start the add-on.

Testing (once add-on is started)

- Trigger generation:

```bash
curl -X POST 'http://<HOME_ASSISTANT_IP>:3000/generate' -H 'x-api-key: REPLACE_WITH_STRONG_SECRET'
```

- Check mirrored files in Home Assistant (served at `/local`):

  - `https://<HOME_ASSISTANT_HOST>/local/ai-tools/status.txt`
  - `https://<HOME_ASSISTANT_HOST>/local/ai-tools/latest_result.json`


Notes

- Do not commit `webhook_secret` to the repository. Use the add-on UI to set it in the Supervisor options.
- The add-on expects the folder `scripts/` to be present inside the add-on folder (copy from the root of this project). Copy `package.json` and `package-lock.json` too so `npm ci` can install dependencies inside the image.
