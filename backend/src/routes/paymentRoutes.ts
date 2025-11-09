/**
 * Payment Routes
 */

import { Router } from 'express';
import * as paymentController from '../controllers/paymentController';
import { authenticate } from '../middleware/auth';
import {
  validateCreatePayment,
  validateUpdatePayment,
  validateUuidParam,
} from '../middleware/validation';

const router = Router();

// All payment routes require authentication
router.use(authenticate);

// Payment CRUD operations
router.get('/', paymentController.getAllPayments);
router.post('/', validateCreatePayment, paymentController.createPayment);
router.get('/:id', validateUuidParam('id'), paymentController.getPaymentById);
router.put('/:id', validateUuidParam('id'), validateUpdatePayment, paymentController.updatePayment);
router.delete('/:id', validateUuidParam('id'), paymentController.deletePayment);

// Payment summary
router.get('/renter/:renterId/summary', validateUuidParam('renterId'), paymentController.getPaymentSummary);

export default router;
