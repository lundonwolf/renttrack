/**
 * Utilities Controller
 * Handles HTTP requests for utility management
 */

import { Request, Response } from 'express';
import * as utilityService from '../services/utilityService';
import * as fileParserService from '../services/fileParserService';

/**
 * GET /api/utilities
 * Get all utilities with optional filtering
 */
export async function getUtilities(req: Request, res: Response) {
  try {
    const { type, startDate, endDate } = req.query;

    const filters: any = {};
    if (type) filters.type = type as string;
    if (startDate) filters.startDate = new Date(startDate as string);
    if (endDate) filters.endDate = new Date(endDate as string);

    const utilities = await utilityService.getUtilities(filters);
    res.json(utilities);
  } catch (error) {
    console.error('Error getting utilities:', error);
    res.status(500).json({ error: 'Failed to get utilities' });
  }
}

/**
 * GET /api/utilities/:id
 * Get a single utility by ID
 */
export async function getUtilityById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const utility = await utilityService.getUtilityById(id);

    if (!utility) {
      res.status(404).json({ error: 'Utility not found' });
      return;
    }

    res.json(utility);
  } catch (error) {
    console.error('Error getting utility:', error);
    res.status(500).json({ error: 'Failed to get utility' });
  }
}

/**
 * POST /api/utilities
 * Create a new utility record
 */
export async function createUtility(req: Request, res: Response) {
  try {
    const data = req.body;

    // Convert date strings to Date objects
    if (data.billingPeriodStart) {
      data.billingPeriodStart = new Date(data.billingPeriodStart);
    }
    if (data.billingPeriodEnd) {
      data.billingPeriodEnd = new Date(data.billingPeriodEnd);
    }

    const utility = await utilityService.createUtility(data);
    res.status(201).json(utility);
  } catch (error) {
    console.error('Error creating utility:', error);
    res.status(500).json({ error: 'Failed to create utility' });
  }
}

/**
 * PUT /api/utilities/:id
 * Update a utility record
 */
export async function updateUtility(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const data = req.body;

    // Convert date strings to Date objects
    if (data.billingPeriodStart) {
      data.billingPeriodStart = new Date(data.billingPeriodStart);
    }
    if (data.billingPeriodEnd) {
      data.billingPeriodEnd = new Date(data.billingPeriodEnd);
    }

    const utility = await utilityService.updateUtility(id, data);
    res.json(utility);
  } catch (error) {
    console.error('Error updating utility:', error);
    res.status(500).json({ error: 'Failed to update utility' });
  }
}

/**
 * DELETE /api/utilities/:id
 * Delete a utility record
 */
export async function deleteUtility(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await utilityService.deleteUtility(id);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting utility:', error);
    res.status(500).json({ error: 'Failed to delete utility' });
  }
}

/**
 * POST /api/utilities/upload
 * Upload and parse CSV or PDF utility bill
 */
export async function uploadUtilityFile(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const file = req.file;
    const { type } = req.body;

    let utilities: utilityService.CreateUtilityData[];

    // Parse based on file type
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      utilities = await fileParserService.parseCSV(file.buffer);
    } else if (file.mimetype === 'application/pdf' || file.originalname.endsWith('.pdf')) {
      if (!type) {
        res.status(400).json({ error: 'Utility type required for PDF files' });
        return;
      }
      const parsed = await fileParserService.parsePDF(file.buffer, type as utilityService.UtilityType);
      utilities = [{ ...parsed, fileName: file.originalname }];
    } else {
      res.status(400).json({ error: 'Unsupported file type. Please upload CSV or PDF' });
      return;
    }

    // Delete existing records that match the billing periods being imported
    // This prevents duplicates when re-uploading the same data
    let deletedCount = 0;
    for (const utility of utilities) {
      const deleted = await utilityService.deleteUtilitiesByPeriod(
        utility.type,
        utility.billingPeriodStart,
        utility.billingPeriodEnd,
        utility.provider
      );
      deletedCount += deleted;
    }

    // Create utility records
    const created = [];
    for (const data of utilities) {
      const utility = await utilityService.createUtility({
        ...data,
        fileName: file.originalname,
      });
      created.push(utility);
    }

    res.status(201).json({
      message: `Successfully imported ${created.length} utility record(s)${deletedCount > 0 ? ` (replaced ${deletedCount} existing records)` : ''}`,
      utilities: created,
      deletedCount,
    });
  } catch (error) {
    console.error('Error uploading utility file:', error);
    res.status(500).json({ error: 'Failed to parse and import file' });
  }
}

/**
 * POST /api/utilities/analyze
 * Get AI analysis for utilities of a specific type
 */
export async function analyzeUtilities(req: Request, res: Response): Promise<void> {
  try {
    const { type, provider } = req.body;

    if (!type) {
      res.status(400).json({ error: 'Utility type required' });
      return;
    }

    const analysis = await utilityService.analyzeUtilities(
      type as utilityService.UtilityType,
      provider as 'lmstudio' | 'ollama' | 'openai' | undefined
    );

    res.json(analysis);
  } catch (error) {
    console.error('Error analyzing utilities:', error);
    const message = error instanceof Error ? error.message : 'Failed to analyze utilities';
    res.status(500).json({ error: message });
  }
}

/**
 * GET /api/utilities/stats
 * Get utility statistics
 */
export async function getUtilityStats(req: Request, res: Response): Promise<void> {
  try {
    const { type } = req.query;
    const stats = await utilityService.getUtilityStats(
      type as utilityService.UtilityType | undefined
    );

    if (!stats) {
      res.json({ message: 'No utility data found' });
      return;
    }

    res.json(stats);
  } catch (error) {
    console.error('Error getting utility stats:', error);
    res.status(500).json({ error: 'Failed to get utility statistics' });
  }
}

/**
 * GET /api/utilities/stats/all
 * Get all utility statistics in a single optimized query
 */
export async function getAllUtilityStats(req: Request, res: Response): Promise<void> {
  try {
    const stats = await utilityService.getAllUtilityStats();
    res.json(stats);
  } catch (error) {
    console.error('Error getting all utility stats:', error);
    res.status(500).json({ error: 'Failed to get utility statistics' });
  }
}
