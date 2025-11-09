/**
 * Report Controller
 * Handles HTTP requests for reports and statistics
 */

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as reportService from '../services/reportService';

/**
 * Get summary statistics
 */
export const getSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filters: any = {};
    if (req.query.startDate) filters.startDate = new Date(req.query.startDate as string);
    if (req.query.endDate) filters.endDate = new Date(req.query.endDate as string);
    if (req.query.renterId) filters.renterId = req.query.renterId as string;

    const summary = await reportService.getSummaryStatistics(filters);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * Get monthly breakdown
 */
export const getMonthlyBreakdown = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const year = req.query.year ? parseInt(req.query.year as string, 10) : undefined;
    const breakdown = await reportService.getMonthlyBreakdown(year);
    res.json(breakdown);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * Get renter payment history
 */
export const getRenterHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { renterId } = req.params;
    const history = await reportService.getRenterPaymentHistory(renterId);
    res.json(history);
  } catch (error) {
    res.status(404).json({ error: (error as Error).message });
  }
};

/**
 * Get outstanding balances
 */
export const getOutstandingBalances = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const month = req.query.month ? parseInt(req.query.month as string, 10) : undefined;
    const year = req.query.year ? parseInt(req.query.year as string, 10) : undefined;
    
    const balances = await reportService.getOutstandingBalances(month, year);
    res.json(balances);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * Export data to CSV
 */
export const exportCSV = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filters: any = {};
    if (req.query.startDate) filters.startDate = new Date(req.query.startDate as string);
    if (req.query.endDate) filters.endDate = new Date(req.query.endDate as string);
    if (req.query.renterId) filters.renterId = req.query.renterId as string;

    const csv = await reportService.exportToCSV(filters);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=rent-report.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};
