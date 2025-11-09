/**
 * Renter Routes
 */

import { Router } from 'express';
import * as renterController from '../controllers/renterController';
import { authenticate } from '../middleware/auth';
import {
  validateCreateRenter,
  validateUpdateRenter,
  validateUuidParam,
} from '../middleware/validation';

const router = Router();

// All renter routes require authentication
router.use(authenticate);

// Renter CRUD operations
router.get('/', renterController.getAllRenters);
router.post('/', validateCreateRenter, renterController.createRenter);
router.get('/:id', validateUuidParam('id'), renterController.getRenterById);
router.put('/:id', validateUuidParam('id'), validateUpdateRenter, renterController.updateRenter);
router.delete('/:id', validateUuidParam('id'), renterController.deleteRenter);

// Renter status
router.get('/:id/status', validateUuidParam('id'), renterController.getRenterStatus);

export default router;
