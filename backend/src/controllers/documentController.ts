/**
 * Document Controller
 * Handles PDF generation for receipts and invoices
 */

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as paymentService from '../services/paymentService';
import * as renterService from '../services/renterService';
import { generateReceipt, generateInvoice } from '../utils/pdfGenerator';

/**
 * Generate receipt PDF for a payment
 */
export const generateReceiptPDF = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { paymentId } = req.params;
    
    const payment = await paymentService.getPaymentById(paymentId);
    const pdfBuffer = await generateReceipt(payment as any);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=receipt-${paymentId}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * Generate invoice PDF for a renter
 */
export const generateInvoicePDF = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { renterId } = req.params;
    const month = req.query.month ? parseInt(req.query.month as string, 10) : new Date().getMonth() + 1;
    const year = req.query.year ? parseInt(req.query.year as string, 10) : new Date().getFullYear();

    const renter = await renterService.getRenterById(renterId);
    const outstanding = await renterService.getOutstandingBalance(renterId, month, year);

    // Get payments for this month
    const payments = renter.payments.filter(
      (p: any) => p.month === month && p.year === year
    );

    const pdfBuffer = await generateInvoice(
      renter as any,
      month,
      year,
      outstanding,
      payments
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${renterId}-${year}-${month}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};
