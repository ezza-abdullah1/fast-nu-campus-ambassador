const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');

class GoogleDriveConfig {
  constructor() {
    this.auth = null;
    this.drive = null;
  }

  async initialize() {
    try {
      // Check if we have OAuth credentials or API key
      const clientId = process.env.GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
      const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

      if (clientId && clientSecret && refreshToken) {
        // Use OAuth2
        const oauth2Client = new google.auth.OAuth2(
          clientId,
          clientSecret,
          'http://localhost'
        );

        oauth2Client.setCredentials({
          refresh_token: refreshToken,
        });

        this.auth = oauth2Client;
        this.drive = google.drive({ version: 'v3', auth: oauth2Client });
        console.log('Google Drive API initialized with OAuth2');
      } else {
        throw new Error('No valid Google authentication credentials found.\n\nPlease follow these steps:\n1. Go to https://console.cloud.google.com/apis/credentials\n2. Create OAuth 2.0 Client ID (Web application)\n3. Add http://localhost:5000/auth/google/callback to Authorized redirect URIs\n4. Copy Client ID and Client Secret to backend/.env\n5. Run: node backend/generate-refresh-token.js\n6. Copy the GOOGLE_REFRESH_TOKEN to backend/.env');
      }

      console.log('Google Drive API initialized successfully');
      return this.drive;
    } catch (error) {
      console.error('Failed to initialize Google Drive API:', error);
      throw error;
    }
  }

  getDrive() {
    if (!this.drive) {
      throw new Error('Google Drive API not initialized. Call initialize() first.');
    }
    return this.drive;
  }
}

module.exports = new GoogleDriveConfig();
