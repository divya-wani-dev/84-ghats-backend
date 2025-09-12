import express, { Request } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { generateTTS } from '../tts-service';
import cloudinary from '../cloudinary';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/audio';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp3|wav|m4a|flac|aac|ogg/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  }
});

// Text-to-Speech endpoint
router.post('/tts', authenticateToken, async (req, res) => {
  try {
    const { text, voice = 'en-US-AriaNeural', speed = 1.0, pitch = 0 } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Text is required for TTS'
      });
    }

    const audioBuffer = await generateTTS(text, {
      voice,
      speed: parseFloat(speed),
      language: 'en'
    });

    res.json({
      success: true,
      data: {
        audio: audioBuffer.toString('base64'),
        contentType: 'audio/mp3',
        text,
        voice,
        speed,
        pitch
      }
    });
  } catch (error) {
    console.error('TTS error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing TTS',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Upload audio file
router.post('/upload', authenticateToken, upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No audio file provided'
      });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: 'video',
      folder: 'audio-uploads'
    });

    // Clean up local file
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      message: 'Audio uploaded successfully',
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        duration: result.duration,
        size: result.bytes
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading audio',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get user's audio files
router.get('/my-audio', authenticateToken, async (req, res) => {
  try {
    // This would typically query a database for user's audio files
    // For now, return a mock response
    res.json({
      success: true,
      data: {
        files: [],
        total: 0
      }
    });
  } catch (error) {
    console.error('Error fetching user audio:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user audio files',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Delete audio file
router.delete('/delete/:publicId', authenticateToken, async (req, res) => {
  try {
    const { publicId } = req.params;

    // This would typically delete from database and Cloudinary
    // For now, return success
    res.json({
      success: true,
      message: 'Audio file deleted successfully'
    });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting audio file',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
