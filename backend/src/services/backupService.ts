/**
 * Backup Service
 * Handles database and settings backups
 */

import { prisma } from '../models/database';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';

const execAsync = promisify(exec);

const BACKUP_DIR = process.env.BACKUP_DIR || '/app/backups';

/**
 * Ensure backup directory exists
 */
async function ensureBackupDir(): Promise<void> {
  try {
    await fs.mkdir(BACKUP_DIR, { recursive: true });
  } catch (error) {
    console.error('Error creating backup directory:', error);
  }
}

/**
 * Create a database backup using pg_dump
 */
export async function createDatabaseBackup(): Promise<string> {
  await ensureBackupDir();

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `database_backup_${timestamp}.sql`;
  const filePath = path.join(BACKUP_DIR, fileName);

  // Create backup record
  const backup = await prisma.backup.create({
    data: {
      type: 'DATABASE',
      fileName,
      filePath,
      size: 0,
      status: 'IN_PROGRESS',
    },
  });

  try {
    // Get database credentials from environment
    const dbHost = process.env.DATABASE_HOST || 'postgres';
    const dbPort = process.env.DATABASE_PORT || '5432';
    const dbName = process.env.DATABASE_NAME || 'rentapp';
    const dbUser = process.env.DATABASE_USER || 'financeapp';
    const dbPassword = process.env.DATABASE_PASSWORD || 'finance123';

    // Execute pg_dump
    const command = `PGPASSWORD="${dbPassword}" pg_dump -h ${dbHost} -p ${dbPort} -U ${dbUser} -d ${dbName} -F p -f ${filePath}`;
    
    await execAsync(command);

    // Get file size
    const stats = await fs.stat(filePath);

    // Update backup record
    await prisma.backup.update({
      where: { id: backup.id },
      data: {
        status: 'COMPLETED',
        size: stats.size,
        completedAt: new Date(),
      },
    });

    return backup.id;
  } catch (error) {
    // Update backup record with error
    await prisma.backup.update({
      where: { id: backup.id },
      data: {
        status: 'FAILED',
        errorMessage: (error as Error).message,
        completedAt: new Date(),
      },
    });

    throw new Error(`Database backup failed: ${(error as Error).message}`);
  }
}

/**
 * Create a settings backup (export all settings as JSON)
 */
export async function createSettingsBackup(): Promise<string> {
  await ensureBackupDir();

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `settings_backup_${timestamp}.json`;
  const filePath = path.join(BACKUP_DIR, fileName);

  // Create backup record
  const backup = await prisma.backup.create({
    data: {
      type: 'SETTINGS',
      fileName,
      filePath,
      size: 0,
      status: 'IN_PROGRESS',
    },
  });

  try {
    // Get all settings
    const settings = await prisma.settings.findMany();

    // Write to file
    const jsonData = JSON.stringify(settings, null, 2);
    await fs.writeFile(filePath, jsonData, 'utf8');

    // Get file size
    const stats = await fs.stat(filePath);

    // Update backup record
    await prisma.backup.update({
      where: { id: backup.id },
      data: {
        status: 'COMPLETED',
        size: stats.size,
        completedAt: new Date(),
      },
    });

    return backup.id;
  } catch (error) {
    // Update backup record with error
    await prisma.backup.update({
      where: { id: backup.id },
      data: {
        status: 'FAILED',
        errorMessage: (error as Error).message,
        completedAt: new Date(),
      },
    });

    throw new Error(`Settings backup failed: ${(error as Error).message}`);
  }
}

/**
 * Restore settings from backup
 */
export async function restoreSettingsBackup(backupId: string): Promise<void> {
  const backup = await prisma.backup.findUnique({
    where: { id: backupId },
  });

  if (!backup) {
    throw new Error('Backup not found');
  }

  if (backup.type !== 'SETTINGS') {
    throw new Error('Invalid backup type. Expected SETTINGS backup.');
  }

  if (backup.status !== 'COMPLETED') {
    throw new Error('Cannot restore from incomplete backup');
  }

  try {
    // Read backup file
    const jsonData = await fs.readFile(backup.filePath, 'utf8');
    const settings = JSON.parse(jsonData);

    // Delete existing settings
    await prisma.settings.deleteMany({});

    // Insert backed up settings
    for (const setting of settings) {
      await prisma.settings.create({
        data: {
          key: setting.key,
          value: setting.value,
          category: setting.category,
        },
      });
    }
  } catch (error) {
    throw new Error(`Settings restore failed: ${(error as Error).message}`);
  }
}

/**
 * List all backups
 */
export async function listBackups(type?: 'DATABASE' | 'SETTINGS') {
  const where = type ? { type } : {};

  return await prisma.backup.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Get backup by ID
 */
export async function getBackup(id: string) {
  return await prisma.backup.findUnique({
    where: { id },
  });
}

/**
 * Delete old backups based on retention policy
 */
export async function cleanOldBackups(retentionDays: number = 30): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

  const oldBackups = await prisma.backup.findMany({
    where: {
      createdAt: {
        lt: cutoffDate,
      },
      status: 'COMPLETED',
    },
  });

  let deletedCount = 0;

  for (const backup of oldBackups) {
    try {
      // Delete file
      await fs.unlink(backup.filePath);
      
      // Delete record
      await prisma.backup.delete({
        where: { id: backup.id },
      });

      deletedCount++;
    } catch (error) {
      console.error(`Error deleting backup ${backup.id}:`, error);
    }
  }

  return deletedCount;
}

/**
 * Download backup file
 */
export async function downloadBackup(id: string): Promise<{ fileName: string; filePath: string }> {
  const backup = await prisma.backup.findUnique({
    where: { id },
  });

  if (!backup) {
    throw new Error('Backup not found');
  }

  if (backup.status !== 'COMPLETED') {
    throw new Error('Backup is not available for download');
  }

  return {
    fileName: backup.fileName,
    filePath: backup.filePath,
  };
}
