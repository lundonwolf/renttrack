/**
 * Settings Routes
 * API endpoints for application settings and backups
 */

import { Router } from 'express';
import * as settingsController from '../controllers/settingsController';

const router = Router();

// Backup routes - MUST come before /:category route to avoid conflicts
router.post('/backups/database', settingsController.createDatabaseBackup);
router.post('/backups/settings', settingsController.createSettingsBackup);
router.get('/backups', settingsController.listBackups);
router.get('/backups/:id/download', settingsController.downloadBackup);
router.post('/backups/:id/restore', settingsController.restoreSettingsBackup);
router.delete('/backups/cleanup', settingsController.cleanOldBackups);

// Settings routes
router.get('/', settingsController.getAllSettings);
router.get('/:category', settingsController.getSettingsByCategory);
router.put('/llm', settingsController.updateLLMSettings);
router.put('/theme', settingsController.updateThemeSettings);
router.put('/currency', settingsController.updateCurrencySettings);
router.put('/backup', settingsController.updateBackupSettings);
router.put('/general', settingsController.updateGeneralSettings);

export default router;
