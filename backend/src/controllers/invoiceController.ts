/**
 * Invoice Controller
 * Handles invoice and receipt generation
 */

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as invoiceService from '../services/invoiceService';

/**
 * Generate invoice for a renter for a date range
 */
export const generateInvoice = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { renterId } = req.params;
    const { startDate, endDate } = req.query;

    const invoice = await invoiceService.generateInvoice(
      renterId,
      startDate as string,
      endDate as string
    );

    res.json(invoice);
  } catch (error) {
    console.error('Error generating invoice:', error);
    res.status(400).json({ error: (error as Error).message });
  }
};

/**
 * Generate receipt for a specific payment
 */
export const generateReceipt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { paymentId } = req.params;

    const receipt = await invoiceService.generateReceipt(paymentId);

    res.json(receipt);
  } catch (error) {
    console.error('Error generating receipt:', error);
    res.status(400).json({ error: (error as Error).message });
  }
};

/**
 * Generate statement for a renter for a date range
 */
export const generateStatement = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { renterId } = req.params;
    const { startDate, endDate } = req.query;

    const statement = await invoiceService.generateStatement(
      renterId,
      startDate as string,
      endDate as string
    );

    res.json(statement);
  } catch (error) {
    console.error('Error generating statement:', error);
    res.status(400).json({ error: (error as Error).message });
  }
};
