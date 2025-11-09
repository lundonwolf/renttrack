/**
 * Document Routes
 */

import { Router } from 'express';
import * as documentController from '../controllers/documentController';
import { authenticate } from '../middleware/auth';
import { validateUuidParam } from '../middleware/validation';

const router = Router();

// All document routes require authentication
router.use(authenticate);

// Document generation endpoints
router.get('/receipt/:paymentId', validateUuidParam('paymentId'), documentController.generateReceiptPDF);
router.get('/invoice/:renterId', validateUuidParam('renterId'), documentController.generateInvoicePDF);

export default router;
