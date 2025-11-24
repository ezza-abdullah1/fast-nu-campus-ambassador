const { google } = require('googleapis');
const readline = require('readline');
require('dotenv').config();

// Get OAuth credentials from environment variables
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = 'http://localhost:5000/auth/google/callback';

// Validate required environment variables
if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('❌ Missing required environment variables!');
  console.error('Please make sure these are set in your backend/.env file:');
  console.error('GOOGLE_CLIENT_ID=your_client_id');
  console.error('GOOGLE_CLIENT_SECRET=your_client_secret');
  process.exit(1);
}

console.log('✅ Using OAuth credentials from .env file');
console.log('Client ID:', CLIENT_ID);
console.log('Client Secret:', CLIENT_SECRET ? '***SET***' : 'MISSING');

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  REDIRECT_URI
);

// Generate the auth URL
const scopes = ['https://www.googleapis.com/auth/drive.file'];
const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: scopes,
  prompt: 'consent' // Force consent screen to get refresh token
});

console.log('\n1. Go to this URL and authorize the application:');
console.log(authUrl);
console.log('\n2. After authorization, you will be redirected to a page that says "Cannot GET /auth/google/callback"');
console.log('3. Copy the ENTIRE URL from your browser address bar and paste it here:');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('\nEnter the full redirect URL: ', async (input) => {
  try {
    // Extract code from URL or use as-is if it's just the code
    let code = input;
    if (input.includes('code=')) {
      const url = new URL(input);
      code = url.searchParams.get('code');
    }

    const { tokens } = await oauth2Client.getToken(code);
    console.log('\n✅ Success! Add these to your backend/.env file:');
    console.log(`GOOGLE_CLIENT_ID=${CLIENT_ID}`);
    console.log(`GOOGLE_CLIENT_SECRET=${CLIENT_SECRET}`);
    console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
    console.log(`GOOGLE_DRIVE_FOLDER_ID=${process.env.GOOGLE_DRIVE_FOLDER_ID || 'YOUR_FOLDER_ID_HERE'}`);
  } catch (error) {
    console.error('\n❌ Error getting tokens:', error.message);
    console.error('\nMake sure you copied the entire URL from the browser.');
  }
  rl.close();
});
