
# Stream Deck — quick setup (iMac)

1. Plug Stream Deck into your iMac and install the Elgato Stream Deck app.

2. Create a button that opens a URL (preferred):

- Use Home Assistant webhook URL or the dashboard URL that triggers `script.trigger_po_generator`.

Example webhook button (use your HA webhook URL):

- Action: Open Website
- URL: `https://HOME_ASSISTANT_URL/api/webhook/YOUR_WEBHOOK_ID`

3. Alternative: configure the button to run a macOS Shortcut that calls the HA REST API (with long-lived token).

Minimal steps — no fluff:

- Button -> Open Website -> HA webhook.
- Make sure your HA URL is accessible from the iMac (LAN).

Security: keep webhook IDs private. Use HA long-lived tokens only inside Shortcut app, never commit them.
