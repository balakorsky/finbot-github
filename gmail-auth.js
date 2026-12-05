// gmail-auth.js
// Local Gmail OAuth authorization using Google's recommended loopback flow.
// Opens the browser automatically and saves credentials/token.json.

const fs = require('fs');
const path = require('path');
const { authenticate } = require('@google-cloud/local-auth');

const CREDENTIALS_PATH = path.join(
  __dirname,
  'credentials',
  'client_secret.json'
);

const TOKEN_PATH = path.join(
  __dirname,
  'credentials',
  'token.json'
);

const GMAIL_MODIFY_SCOPE = 'https://www.googleapis.com/auth/gmail.modify';

async function main() {
  if (!fs.existsSync(CREDENTIALS_PATH)) {
    throw new Error(
      `Missing OAuth credentials file: ${CREDENTIALS_PATH}`
    );
  }

  console.log('Opening Google authorization in browser...');

  const auth = await authenticate({
    scopes: [GMAIL_MODIFY_SCOPE],
    keyfilePath: CREDENTIALS_PATH,
  });

  if (!auth.credentials.scope?.split(/\s+/).includes(GMAIL_MODIFY_SCOPE)) {
    throw new Error('Gmail modify access was not granted. Run npm run auth and grant the requested access.');
  }

  if (!auth.credentials.refresh_token) {
    throw new Error('Google did not return a refresh token. Revoke this app’s access in your Google Account and run npm run auth again.');
  }

  fs.mkdirSync(
    path.dirname(TOKEN_PATH),
    { recursive: true }
  );

  fs.writeFileSync(
    TOKEN_PATH,
    JSON.stringify(auth.credentials, null, 2)
  );

  console.log('');
  console.log('✅ Gmail authorization successful');
  console.log(`✅ Token saved to: ${TOKEN_PATH}`);
  console.log('');
  console.log(
    'Next: test with "npm run fetch", then update GitHub Secret TOKEN_JSON.'
  );
}

main().catch((err) => {
  console.error(`❌ Gmail authorization failed: ${err.message}`);
  process.exit(1);
});
