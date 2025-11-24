const axios = require('axios');

class N8nService {
  constructor() {
    this.storeResourceUrl = process.env.N8N_STORE_RESOURCE_WEBHOOK_URL;
    this.getResourcesUrl = process.env.N8N_GET_RESOURCES_WEBHOOK_URL;
  }

  /**
   * Store resource details in database via n8n workflow
   * @param {Object} resourceData - Resource metadata
   * @returns {Promise<Object>} - Response from n8n workflow
   */
  async storeResource(resourceData) {
    try {
      if (!this.storeResourceUrl) {
        throw new Error('N8N_STORE_RESOURCE_WEBHOOK_URL is not configured');
      }

      const payload = {
        file_name: resourceData.fileName,
        course: resourceData.metadata.course,
        teacher: resourceData.metadata.teacher || null,
        type: resourceData.metadata.type,
        drive_url: resourceData.webViewLink,
        // Additional data for reference (not in DB)
        fileId: resourceData.fileId,
        downloadUrl: resourceData.webContentLink,
        fileSize: resourceData.fileSize,
        mimeType: resourceData.mimeType,
      };

      console.log('Sending resource data to n8n:', payload);

      const response = await axios.post(this.storeResourceUrl, payload, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10 second timeout
      });

      console.log('n8n store response:', response.data);

      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      console.error('Error calling n8n store workflow:', error.message);

      // Don't throw error - we still want the upload to succeed even if n8n fails
      return {
        success: false,
        error: error.message,
        message: 'Failed to store in database, but file uploaded to Drive successfully',
      };
    }
  }

  /**
   * Get all resources from database via n8n workflow
   * @param {Object} options - Query options
   * @returns {Promise<Object>} - Resources from database
   */
  async getResources(options = {}) {
    try {
      if (!this.getResourcesUrl) {
        throw new Error('N8N_GET_RESOURCES_WEBHOOK_URL is not configured');
      }

      const { search = '', type = '', course = '' } = options;

      // Build query parameters
      const params = {};
      if (search) params.search = search;
      if (type) params.type = type;
      if (course) params.course = course;

      console.log('Fetching resources from n8n with params:', params);

      const response = await axios.get(this.getResourcesUrl, {
        params: params,
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000, // 10 second timeout
      });

      // n8n returns the data in response.data
      // The actual webhook response is in response.data
      const responseData = response.data;

      console.log('n8n raw response:', JSON.stringify(responseData).substring(0, 200));

      return {
        success: true,
        data: responseData, // This will be { data: [...] } from n8n
      };
    } catch (error) {
      console.error('Error calling n8n get workflow:', error.message);
      throw new Error(`Failed to fetch resources from database: ${error.message}`);
    }
  }

  /**
   * Get single resource by ID from database via n8n workflow
   * @param {string} fileId - Google Drive file ID
   * @returns {Promise<Object>} - Resource details
   */
  async getResourceById(fileId) {
    try {
      if (!this.getResourcesUrl) {
        throw new Error('N8N_GET_RESOURCES_WEBHOOK_URL is not configured');
      }

      console.log('Fetching resource from n8n with fileId:', fileId);

      const response = await axios.get(`${this.getResourcesUrl}/${fileId}`, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      console.error('Error calling n8n get single resource workflow:', error.message);
      throw new Error(`Failed to fetch resource from database: ${error.message}`);
    }
  }
}

module.exports = new N8nService();
