/**
 * Settings Service
 * Handles application settings management
 */

import { prisma } from '../models/database';

export interface SettingValue {
  key: string;
  value: any;
  category: string;
}

export interface LLMSettings {
  provider: 'lmstudio' | 'ollama' | 'openai';
  lmstudio: {
    endpoint: string;
    model: string;
  };
  ollama: {
    endpoint: string;
    model: string;
  };
  openai: {
    apiKey: string;
    model: string;
  };
}

export interface ThemeSettings {
  mode: 'light' | 'dark';
  primaryColor: string;
}

export interface CurrencySettings {
  code: string;
  symbol: string;
  position: 'before' | 'after';
  decimals: number;
}

export interface BackupSettings {
  autoBackup: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  retention: number; // days
}

export interface GeneralSettings {
  appName: string;
  timezone: string;
}

/**
 * Get a single setting by key
 */
export async function getSetting(key: string): Promise<any> {
  const setting = await prisma.settings.findUnique({
    where: { key },
  });

  if (!setting) {
    return null;
  }

  // Parse JSON values
  try {
    return JSON.parse(setting.value);
  } catch {
    // Return raw value if not JSON
    return setting.value;
  }
}

/**
 * Get all settings by category
 */
export async function getSettingsByCategory(category: string): Promise<Record<string, any>> {
  const settings = await prisma.settings.findMany({
    where: { category },
  });

  const result: Record<string, any> = {};
  
  for (const setting of settings) {
    // Extract the sub-key (everything after "category.")
    const subKey = setting.key.replace(`${category}.`, '');
    
    // Parse JSON values
    try {
      const value = JSON.parse(setting.value);
      
      // Handle nested keys (e.g., "lmstudio.endpoint")
      const parts = subKey.split('.');
      if (parts.length === 1) {
        result[parts[0]] = value;
      } else {
        // Create nested object
        if (!result[parts[0]]) {
          result[parts[0]] = {};
        }
        result[parts[0]][parts[1]] = value;
      }
    } catch {
      result[subKey] = setting.value;
    }
  }

  return result;
}

/**
 * Get all LLM settings
 */
export async function getLLMSettings(): Promise<LLMSettings> {
  return await getSettingsByCategory('llm') as LLMSettings;
}

/**
 * Get theme settings
 */
export async function getThemeSettings(): Promise<ThemeSettings> {
  return await getSettingsByCategory('theme') as ThemeSettings;
}

/**
 * Get currency settings
 */
export async function getCurrencySettings(): Promise<CurrencySettings> {
  return await getSettingsByCategory('currency') as CurrencySettings;
}

/**
 * Get backup settings
 */
export async function getBackupSettings(): Promise<BackupSettings> {
  return await getSettingsByCategory('backup') as BackupSettings;
}

/**
 * Get general settings
 */
export async function getGeneralSettings(): Promise<GeneralSettings> {
  return await getSettingsByCategory('general') as GeneralSettings;
}

/**
 * Get all settings organized by category
 */
export async function getAllSettings() {
  const [llm, theme, currency, backup, general] = await Promise.all([
    getLLMSettings(),
    getThemeSettings(),
    getCurrencySettings(),
    getBackupSettings(),
    getGeneralSettings(),
  ]);

  return {
    llm,
    theme,
    currency,
    backup,
    general,
  };
}

/**
 * Update a single setting
 */
export async function updateSetting(key: string, value: any): Promise<void> {
  // Convert value to JSON string if it's an object
  const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

  await prisma.settings.upsert({
    where: { key },
    update: {
      value: stringValue,
      updatedAt: new Date(),
    },
    create: {
      key,
      value: stringValue,
      category: key.split('.')[0], // Extract category from key
    },
  });
}

/**
 * Update multiple settings at once
 */
export async function updateSettings(settings: Record<string, any>): Promise<void> {
  const promises = Object.entries(settings).map(([key, value]) =>
    updateSetting(key, value)
  );

  await Promise.all(promises);
}

/**
 * Update LLM settings
 */
export async function updateLLMSettings(settings: Partial<LLMSettings>): Promise<void> {
  const updates: Record<string, any> = {};

  if (settings.provider) {
    updates['llm.provider'] = settings.provider;
  }
  if (settings.lmstudio) {
    if (settings.lmstudio.endpoint) updates['llm.lmstudio.endpoint'] = settings.lmstudio.endpoint;
    if (settings.lmstudio.model) updates['llm.lmstudio.model'] = settings.lmstudio.model;
  }
  if (settings.ollama) {
    if (settings.ollama.endpoint) updates['llm.ollama.endpoint'] = settings.ollama.endpoint;
    if (settings.ollama.model) updates['llm.ollama.model'] = settings.ollama.model;
  }
  if (settings.openai) {
    if (settings.openai.apiKey !== undefined) updates['llm.openai.apiKey'] = settings.openai.apiKey;
    if (settings.openai.model) updates['llm.openai.model'] = settings.openai.model;
  }

  await updateSettings(updates);
}

/**
 * Update theme settings
 */
export async function updateThemeSettings(settings: Partial<ThemeSettings>): Promise<void> {
  const updates: Record<string, any> = {};

  if (settings.mode) updates['theme.mode'] = settings.mode;
  if (settings.primaryColor) updates['theme.primaryColor'] = settings.primaryColor;

  await updateSettings(updates);
}

/**
 * Update currency settings
 */
export async function updateCurrencySettings(settings: Partial<CurrencySettings>): Promise<void> {
  const updates: Record<string, any> = {};

  if (settings.code) updates['currency.code'] = settings.code;
  if (settings.symbol) updates['currency.symbol'] = settings.symbol;
  if (settings.position) updates['currency.position'] = settings.position;
  if (settings.decimals !== undefined) updates['currency.decimals'] = settings.decimals;

  await updateSettings(updates);
}

/**
 * Update backup settings
 */
export async function updateBackupSettings(settings: Partial<BackupSettings>): Promise<void> {
  const updates: Record<string, any> = {};

  if (settings.autoBackup !== undefined) updates['backup.autoBackup'] = settings.autoBackup;
  if (settings.frequency) updates['backup.frequency'] = settings.frequency;
  if (settings.retention !== undefined) updates['backup.retention'] = settings.retention;

  await updateSettings(updates);
}

/**
 * Update general settings
 */
export async function updateGeneralSettings(settings: Partial<GeneralSettings>): Promise<void> {
  const updates: Record<string, any> = {};

  if (settings.appName) updates['general.appName'] = settings.appName;
  if (settings.timezone) updates['general.timezone'] = settings.timezone;

  await updateSettings(updates);
}

/**
 * Reset settings to defaults
 */
export async function resetSettings(category?: string): Promise<void> {
  if (category) {
    await prisma.settings.deleteMany({
      where: { category },
    });
  } else {
    await prisma.settings.deleteMany({});
  }

  // Defaults will be recreated by the migration script if needed
  // Or you can re-insert them here
}
