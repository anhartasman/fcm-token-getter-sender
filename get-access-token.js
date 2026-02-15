// get-fcm-token.js
const { google } = require("googleapis");
const fs = require("fs");
const path = require("path");

const saPath = path.join(__dirname, "service-account.json");
if (!fs.existsSync(saPath)) {
  console.error("Service account file not found at:", saPath);
  process.exit(1);
}

async function main() {
  const auth = new google.auth.GoogleAuth({
    keyFile: saPath,
    scopes: ["https://www.googleapis.com/auth/firebase.messaging"],
  });

  try {
    const client = await auth.getClient();
    const { token } = await client.getAccessToken();
    if (!token) {
      throw new Error("No access token returned");
    }
    console.log(token);
    const outPath = path.join(__dirname, "access-token.txt");
    try {
      fs.writeFileSync(outPath, token, "utf8");
      console.log("Token saved to", outPath);
    } catch (writeErr) {
      console.error("Failed to write token file:", writeErr);
    }
  } catch (err) {
    console.error("Auth error:", err);
    process.exit(1);
  }
}

main();
