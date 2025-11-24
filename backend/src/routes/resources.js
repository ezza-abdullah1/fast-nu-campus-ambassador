const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const driveService = require('../services/driveService');
const n8nService = require('../services/n8nService');

/**
 * @route   POST /api/resources/upload
 * @desc    Upload a resource file to Google Drive
 * @access  Public
 */
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Extract metadata from request body
    const { course, type, teacher, description } = req.body;

    if (!course || !type) {
      return res.status(400).json({
        success: false,
        message: 'Course name and document type are required'
      });
    }

    // Prepare file data for Google Drive
    const fileData = {
      filePath: req.file.path,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      metadata: {
        course: course,
        type: type,
        teacher: teacher || null,
        description: description || null,
        originalFileName: req.file.originalname,
        uploadedAt: new Date().toISOString(),
        fileSize: req.file.size,
      }
    };

    // Upload to Google Drive
    const result = await driveService.uploadFile(fileData);

    // Store resource details in database via n8n workflow
    const n8nResult = await n8nService.storeResource(result);

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: result,
      dbStored: n8nResult.success,
      dbMessage: n8nResult.message || 'Stored in database successfully'
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload file',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/resources
 * @desc    Get all resources from database via n8n
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const { search = '', type = '', course = '' } = req.query;

    const options = {
      search: search,
      type: type,
      course: course,
    };

    // Fetch resources from database via n8n
    const result = await n8nService.getResources(options);

    // Handle case where n8n returns { data: [...] } or just [...]
    let resources = result.data;

    // If result.data has a nested data property, use that instead
    if (resources && typeof resources === 'object' && resources.data && Array.isArray(resources.data)) {
      resources = resources.data;
    }

    // Ensure resources is an array
    if (!Array.isArray(resources)) {
      resources = [];
    }

    res.status(200).json({
      success: true,
      data: resources,
      count: resources.length
    });

  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve files',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/resources/:fileId
 * @desc    Get single resource metadata from database via n8n
 * @access  Public
 */
router.get('/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;

    // Fetch resource from database via n8n
    const result = await n8nService.getResourceById(fileId);

    res.status(200).json({
      success: true,
      data: result.data
    });

  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve file',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/resources/:fileId/download
 * @desc    Get download URL for a resource
 * @access  Public
 */
router.get('/:fileId/download', async (req, res) => {
  try {
    const { fileId } = req.params;

    const downloadUrl = await driveService.getDownloadUrl(fileId);

    res.status(200).json({
      success: true,
      downloadUrl: downloadUrl
    });

  } catch (error) {
    console.error('Get download URL error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get download URL',
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/resources/:fileId
 * @desc    Delete a resource from Google Drive
 * @access  Public (You may want to add authentication)
 */
router.delete('/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;

    await driveService.deleteFile(fileId);

    res.status(200).json({
      success: true,
      message: 'File deleted successfully'
    });

  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file',
      error: error.message
    });
  }
});

module.exports = router;
