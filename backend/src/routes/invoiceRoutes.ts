/**
 * Invoice Routes
 * API routes for invoice and receipt generation
 */

import { Router } from 'express';
import * as invoiceController from '../controllers/invoiceController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Generate invoice for a renter
router.get('/invoice/:renterId', invoiceController.generateInvoice);

// Generate receipt for a payment
router.get('/receipt/:paymentId', invoiceController.generateReceipt);

// Generate statement for a renter
router.get('/statement/:renterId', invoiceController.generateStatement);

export default router;
