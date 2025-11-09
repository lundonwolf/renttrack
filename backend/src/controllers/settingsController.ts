/**
 * Settings Controller
 * Handles HTTP requests for application settings
 */

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as settingsService from '../services/settingsService';
import * as backupService from '../services/backupService';

/**
 * Get all settings
 */
export const getAllSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const settings = await settingsService.getAllSettings();
    res.json(settings);
  } catch (error) {
    console.error('Error getting settings:', error);
    res.status(500).json({ error: 'Failed to get settings' });
  }
};

/**
 * Get settings by category
 */
export const getSettingsByCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { category } = req.params;
    
    let settings;
    switch (category) {
      case 'llm':
        settings = await settingsService.getLLMSettings();
        break;
      case 'theme':
        settings = await settingsService.getThemeSettings();
        break;
      case 'currency':
        settings = await settingsService.getCurrencySettings();
        break;
      case 'backup':
        settings = await settingsService.getBackupSettings();
        break;
      case 'general':
        settings = await settingsService.getGeneralSettings();
        break;
      default:
        settings = await settingsService.getSettingsByCategory(category);
    }

    res.json(settings);
  } catch (error) {
    console.error('Error getting settings by category:', error);
    res.status(500).json({ error: 'Failed to get settings' });
  }
};

/**
 * Update LLM settings
 */
export const updateLLMSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await settingsService.updateLLMSettings(req.body);
    const settings = await settingsService.getLLMSettings();
    res.json(settings);
  } catch (error) {
    console.error('Error updating LLM settings:', error);
    res.status(500).json({ error: 'Failed to update LLM settings' });
  }
};

/**
 * Update theme settings
 */
export const updateThemeSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await settingsService.updateThemeSettings(req.body);
    const settings = await settingsService.getThemeSettings();
    res.json(settings);
  } catch (error) {
    console.error('Error updating theme settings:', error);
    res.status(500).json({ error: 'Failed to update theme settings' });
  }
};

/**
 * Update currency settings
 */
export const updateCurrencySettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await settingsService.updateCurrencySettings(req.body);
    const settings = await settingsService.getCurrencySettings();
    res.json(settings);
  } catch (error) {
    console.error('Error updating currency settings:', error);
    res.status(500).json({ error: 'Failed to update currency settings' });
  }
};

/**
 * Update backup settings
 */
export const updateBackupSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await settingsService.updateBackupSettings(req.body);
    const settings = await settingsService.getBackupSettings();
    res.json(settings);
  } catch (error) {
    console.error('Error updating backup settings:', error);
    res.status(500).json({ error: 'Failed to update backup settings' });
  }
};

/**
 * Update general settings
 */
export const updateGeneralSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await settingsService.updateGeneralSettings(req.body);
    const settings = await settingsService.getGeneralSettings();
    res.json(settings);
  } catch (error) {
    console.error('Error updating general settings:', error);
    res.status(500).json({ error: 'Failed to update general settings' });
  }
};

/**
 * Create database backup
 */
export const createDatabaseBackup = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const backupId = await backupService.createDatabaseBackup();
    const backup = await backupService.getBackup(backupId);
    res.json(backup);
  } catch (error) {
    console.error('Error creating database backup:', error);
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * Create settings backup
 */
export const createSettingsBackup = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const backupId = await backupService.createSettingsBackup();
    const backup = await backupService.getBackup(backupId);
    res.json(backup);
  } catch (error) {
    console.error('Error creating settings backup:', error);
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * List all backups
 */
export const listBackups = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const type = req.query.type as 'DATABASE' | 'SETTINGS' | undefined;
    const backups = await backupService.listBackups(type);
    res.json(backups);
  } catch (error) {
    console.error('Error listing backups:', error);
    res.status(500).json({ error: 'Failed to list backups' });
  }
};

/**
 * Download backup
 */
export const downloadBackup = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { fileName, filePath } = await backupService.downloadBackup(id);
    
    res.download(filePath, fileName);
  } catch (error) {
    console.error('Error downloading backup:', error);
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * Restore settings backup
 */
export const restoreSettingsBackup = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await backupService.restoreSettingsBackup(id);
    res.json({ message: 'Settings restored successfully' });
  } catch (error) {
    console.error('Error restoring settings:', error);
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * Clean old backups
 */
export const cleanOldBackups = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const retentionDays = parseInt(req.query.retentionDays as string) || 30;
    const deletedCount = await backupService.cleanOldBackups(retentionDays);
    res.json({ message: `Deleted ${deletedCount} old backups` });
  } catch (error) {
    console.error('Error cleaning old backups:', error);
    res.status(500).json({ error: 'Failed to clean old backups' });
  }
};
