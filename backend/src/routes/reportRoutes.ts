/**
 * Report Routes
 */

import { Router } from 'express';
import * as reportController from '../controllers/reportController';
import { authenticate } from '../middleware/auth';
import { validateUuidParam } from '../middleware/validation';

const router = Router();

// All report routes require authentication
router.use(authenticate);

// Report endpoints
router.get('/summary', reportController.getSummary);
router.get('/monthly', reportController.getMonthlyBreakdown);
router.get('/renter/:renterId', validateUuidParam('renterId'), reportController.getRenterHistory);
router.get('/outstanding', reportController.getOutstandingBalances);
router.get('/export', reportController.exportCSV);

export default router;
