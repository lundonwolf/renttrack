/**
 * Payment Controller
 * Handles HTTP requests for payment management
 */

import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as paymentService from '../services/paymentService';
import { PaymentStatus } from '@prisma/client';

/**
 * Get all payments with optional filters
 */
export const getAllPayments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filters: any = {};

    if (req.query.renterId) filters.renterId = req.query.renterId as string;
    if (req.query.month) filters.month = parseInt(req.query.month as string, 10);
    if (req.query.year) filters.year = parseInt(req.query.year as string, 10);
    if (req.query.status) filters.status = req.query.status as PaymentStatus;
    if (req.query.startDate) filters.startDate = new Date(req.query.startDate as string);
    if (req.query.endDate) filters.endDate = new Date(req.query.endDate as string);

    const payments = await paymentService.getAllPayments(filters);
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

/**
 * Get payment by ID
 */
export const getPaymentById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const payment = await paymentService.getPaymentById(id);
    res.json(payment);
  } catch (error) {
    res.status(404).json({ error: (error as Error).message });
  }
};

/**
 * Create new payment
 */
export const createPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    console.log('Creating payment with data:', JSON.stringify(req.body, null, 2));
    const payment = await paymentService.createPayment(req.body);
    console.log('Payment created successfully:', payment.id);
    res.status(201).json(payment);
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(400).json({ error: (error as Error).message });
  }
};

/**
 * Update payment
 */
export const updatePayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const payment = await paymentService.updatePayment(id, req.body);
    res.json(payment);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

/**
 * Delete payment
 */
export const deletePayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await paymentService.deletePayment(id);
    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

/**
 * Get payment summary for a renter
 */
export const getPaymentSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { renterId } = req.params;
    const summary = await paymentService.getPaymentSummary(renterId);
    res.json(summary);
  } catch (error) {
    res.status(404).json({ error: (error as Error).message });
  }
};
