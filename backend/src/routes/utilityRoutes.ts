/**
 * Utility Routes
 * API routes for utility management
 */

import { Router } from 'express';
import multer from 'multer';
import * as utilityController from '../controllers/utilityController';

const router = Router();

// Configure multer for file uploads (store in memory)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only CSV and PDF files
    if (
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/pdf' ||
      file.originalname.endsWith('.csv') ||
      file.originalname.endsWith('.pdf')
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and PDF files are allowed'));
    }
  },
});

// Utility CRUD routes
router.get('/', utilityController.getUtilities);
router.get('/stats/all', utilityController.getAllUtilityStats); // Must come before /stats
router.get('/stats', utilityController.getUtilityStats);
router.get('/:id', utilityController.getUtilityById);
router.post('/', utilityController.createUtility);
router.put('/:id', utilityController.updateUtility);
router.delete('/:id', utilityController.deleteUtility);

// File upload route
router.post('/upload', upload.single('file'), utilityController.uploadUtilityFile);

// AI analysis route
router.post('/analyze', utilityController.analyzeUtilities);

export default router;
