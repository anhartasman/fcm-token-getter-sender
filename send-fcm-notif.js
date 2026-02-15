// send-fcm-notif.js
// Reads device token and FCM access token from .env
// Usage: node send-fcm-notif.js [title] [body]
const fs = require("fs");
const path = require("path");
const https = require("https");

const saPath = path.join(__dirname, "service-account.json");
if (!fs.existsSync(saPath)) {
  console.error("Service account file not found at:", saPath);
  process.exit(1);
}

const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const raw = fs.readFileSync(envPath, "utf8");
  raw.split(/\r?\n/).forEach((line) => {
    if (!line || /^\s*#/.test(line)) return;
    const [key, ...rest] = line.split("=");
    if (key && rest.length) {
      process.env[key.trim()] = rest.join("=").trim();
    }
  });
}

const { project_id } = JSON.parse(fs.readFileSync(saPath, "utf8"));
const deviceToken = process.env.DEVICE_TOKEN;
let accessToken = undefined;
{
  const tokenPath = path.join(__dirname, "access-token.txt");
  if (fs.existsSync(tokenPath)) {
    accessToken = fs.readFileSync(tokenPath, "utf8").trim();
  }
}
// Load message template from file
const notifPath = path.join(__dirname, "notif-message.json");
let messageTemplate = { message: {} };
try {
  messageTemplate = JSON.parse(fs.readFileSync(notifPath, "utf8"));
} catch (e) {
  console.error("Failed to read notif-message.json:", e);
  process.exit(1);
}

const messageBase = messageTemplate.message || {};

if (!deviceToken || !accessToken) {
  console.error(
    "Missing tokens. Ensure .env has DEVICE_TOKEN from app and access-token.txt exists.",
  );
  process.exit(1);
}

function sendNotification() {
  const message = {
    message: {
      ...messageBase,
      token: deviceToken, // override token from file
    },
  };

  const data = JSON.stringify(message);
  const options = {
    host: "fcm.googleapis.com",
    path: `/v1/projects/${project_id}/messages:send`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
      "Content-Length": Buffer.byteLength(data),
    },
  };

  const req = https.request(options, (res) => {
    let bodyData = "";
    res.on("data", (chunk) => (bodyData += chunk));
    res.on("end", () => {
      if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
        console.log("Sent! Response:", bodyData || "<empty>");
      } else {
        console.error(
          `Send error: status ${res.statusCode}\n${bodyData || "<no body>"}`,
        );
        process.exit(1);
      }
    });
  });

  req.on("error", (err) => {
    console.error("Send error:", err);
    process.exit(1);
  });

  req.write(data);
  req.end();
}

sendNotification();
