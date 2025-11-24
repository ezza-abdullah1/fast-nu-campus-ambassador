const fs = require('fs');
const path = require('path');
const driveConfig = require('../config/googleDrive');

class DriveService {
  constructor() {
    this.folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  }

  /**
   * Upload a file to Google Drive
   * @param {Object} fileData - File metadata and path
   * @returns {Promise<Object>} - Uploaded file info
   */
  async uploadFile(fileData) {
    try {
      const drive = driveConfig.getDrive();
      const { filePath, fileName, mimeType, metadata } = fileData;

      const fileMetadata = {
        name: fileName,
        parents: [this.folderId],
        description: JSON.stringify(metadata), // Store additional metadata in description
      };

      const media = {
        mimeType: mimeType,
        body: fs.createReadStream(filePath),
      };

      const response = await drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, name, size, mimeType, createdTime, webViewLink, webContentLink',
      });

      // Make file accessible to anyone with the link
      await drive.permissions.create({
        fileId: response.data.id,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      // Clean up local file after upload
      fs.unlinkSync(filePath);

      return {
        fileId: response.data.id,
        fileName: response.data.name,
        fileSize: response.data.size,
        mimeType: response.data.mimeType,
        createdTime: response.data.createdTime,
        webViewLink: response.data.webViewLink,
        webContentLink: response.data.webContentLink,
        metadata: metadata,
      };
    } catch (error) {
      console.error('Error uploading file to Google Drive:', error);
      // Clean up local file on error
      if (fileData.filePath && fs.existsSync(fileData.filePath)) {
        fs.unlinkSync(fileData.filePath);
      }
      throw error;
    }
  }

  /**
   * List all files in the specified folder
   * @param {Object} options - Query options (pageSize, pageToken, etc.)
   * @returns {Promise<Object>} - List of files
   */
  async listFiles(options = {}) {
    try {
      const drive = driveConfig.getDrive();
      const {
        pageSize = 100,
        pageToken = null,
        query = null,
      } = options;

      let q = `'${this.folderId}' in parents and trashed=false`;
      if (query) {
        q += ` and (name contains '${query}' or fullText contains '${query}')`;
      }

      const response = await drive.files.list({
        q: q,
        pageSize: pageSize,
        pageToken: pageToken,
        fields: 'nextPageToken, files(id, name, size, mimeType, createdTime, modifiedTime, description, webViewLink, webContentLink)',
        orderBy: 'createdTime desc',
      });

      const files = response.data.files.map(file => {
        let metadata = {};
        try {
          if (file.description) {
            metadata = JSON.parse(file.description);
          }
        } catch (e) {
          metadata = {};
        }

        return {
          fileId: file.id,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.mimeType,
          createdTime: file.createdTime,
          modifiedTime: file.modifiedTime,
          webViewLink: file.webViewLink,
          webContentLink: file.webContentLink,
          metadata: metadata,
        };
      });

      return {
        files: files,
        nextPageToken: response.data.nextPageToken || null,
      };
    } catch (error) {
      console.error('Error listing files from Google Drive:', error);
      throw error;
    }
  }

  /**
   * Get file metadata by ID
   * @param {string} fileId - Google Drive file ID
   * @returns {Promise<Object>} - File metadata
   */
  async getFileMetadata(fileId) {
    try {
      const drive = driveConfig.getDrive();

      const response = await drive.files.get({
        fileId: fileId,
        fields: 'id, name, size, mimeType, createdTime, modifiedTime, description, webViewLink, webContentLink',
      });

      let metadata = {};
      try {
        if (response.data.description) {
          metadata = JSON.parse(response.data.description);
        }
      } catch (e) {
        metadata = {};
      }

      return {
        fileId: response.data.id,
        fileName: response.data.name,
        fileSize: response.data.size,
        mimeType: response.data.mimeType,
        createdTime: response.data.createdTime,
        modifiedTime: response.data.modifiedTime,
        webViewLink: response.data.webViewLink,
        webContentLink: response.data.webContentLink,
        metadata: metadata,
      };
    } catch (error) {
      console.error('Error getting file metadata from Google Drive:', error);
      throw error;
    }
  }

  /**
   * Delete a file from Google Drive
   * @param {string} fileId - Google Drive file ID
   * @returns {Promise<boolean>} - Success status
   */
  async deleteFile(fileId) {
    try {
      const drive = driveConfig.getDrive();
      await drive.files.delete({
        fileId: fileId,
      });
      return true;
    } catch (error) {
      console.error('Error deleting file from Google Drive:', error);
      throw error;
    }
  }

  /**
   * Get download URL for a file
   * @param {string} fileId - Google Drive file ID
   * @returns {Promise<string>} - Download URL
   */
  async getDownloadUrl(fileId) {
    try {
      const drive = driveConfig.getDrive();
      const response = await drive.files.get({
        fileId: fileId,
        fields: 'webContentLink',
      });
      return response.data.webContentLink;
    } catch (error) {
      console.error('Error getting download URL from Google Drive:', error);
      throw error;
    }
  }
}

module.exports = new DriveService();
