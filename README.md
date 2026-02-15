# FCM Token Getter & Sender

Small Node.js utility to fetch an FCM OAuth access token from a service account and send a test push notification using the HTTP v1 API.

## Contents
- `get-access-token.js` — obtains an OAuth access token using `service-account.json` and saves it to `access-token.txt`.
- `send-fcm-notif.js` — sends an FCM message using the bearer token from `access-token.txt`, the device token from `.env`, and the payload from `notif-message.json`.
- `notif-message.json` — editable message template (notification + data). `token` inside this file is overwritten by `DEVICE_TOKEN` at send time.
- `notif-message.example.json` — sample payload to copy from.
- `.env` — holds `DEVICE_TOKEN` (the registration token from your client app).

## Prerequisites
- Node.js 18+ recommended
- A Firebase service account JSON with the Cloud Messaging scope
- Network access to `fcm.googleapis.com`

## Setup
1. Install deps (already in `package.json`):
   ```bash
   npm install
   ```
2. Place your service account JSON at `service-account.json` (keep it private; it’s .gitignored).
3. Create `.env` with the client app’s registration token:
   ```env
   DEVICE_TOKEN=your_device_registration_token_here
   ```
4. Prepare your message template by copying the example:
   ```bash
   cp notif-message.example.json notif-message.json
   ```
   Edit `notif-message.json` fields (title, body, data, etc.). You can leave `"token": ""`; the script will inject `DEVICE_TOKEN`.

## Get an access token
Generates `access-token.txt` (also .gitignored):
```bash
node get-access-token.js
```

## Send a notification
Uses `access-token.txt`, `DEVICE_TOKEN` from `.env`, and the payload in `notif-message.json`:
```bash
node send-fcm-notif.js
```

## Notes
- Ensure `DEVICE_TOKEN` is a valid, current registration token from your app. If the app refreshes its token, update `.env`.
- If the bearer token expires, rerun `node get-access-token.js` to refresh `access-token.txt`.
- Secrets are ignored via `.gitignore` (`.env`, `access-token.txt`, `service-account.json`, `notif-message.json`).
- The script sends as-is from `notif-message.json` except for `message.token`, which is always overridden with `DEVICE_TOKEN`.

## Troubleshooting
- `INVALID_ARGUMENT` / "registration token is not valid": check `DEVICE_TOKEN` value (no quotes/whitespace; ensure it’s the latest from the client app).
- `UNAUTHENTICATED` / `permission denied`: refresh `access-token.txt` with `get-access-token.js` and confirm the service account has Firebase Cloud Messaging scope.
