/**
 * Payment Service
 * Handles business logic for payment management
 */

import { prisma } from '../models/database';
import { Payment, PaymentStatus, Prisma } from '@prisma/client';

export interface CreatePaymentInput {
  renterId: string;
  amount: number;
  date?: Date | string;
  month?: number;
  year?: number;
  notes?: string;
}

export interface UpdatePaymentInput {
  amount?: number;
  date?: Date;
  month?: number;
  year?: number;
  status?: PaymentStatus;
  notes?: string;
}

export interface PaymentFilters {
  renterId?: string;
  month?: number;
  year?: number;
  status?: PaymentStatus;
  startDate?: Date;
  endDate?: Date;
}

/**
 * Get all payments with optional filters
 */
export const getAllPayments = async (filters?: PaymentFilters): Promise<Payment[]> => {
  const where: Prisma.PaymentWhereInput = {};

  if (filters?.renterId) where.renterId = filters.renterId;
  if (filters?.month) where.month = filters.month;
  if (filters?.year) where.year = filters.year;
  if (filters?.status) where.status = filters.status;
  
  if (filters?.startDate || filters?.endDate) {
    where.date = {};
    if (filters.startDate) where.date.gte = filters.startDate;
    if (filters.endDate) where.date.lte = filters.endDate;
  }

  return await prisma.payment.findMany({
    where,
    include: {
      renter: true,
    },
    orderBy: { date: 'desc' },
  });
};

/**
 * Get payment by ID
 */
export const getPaymentById = async (id: string): Promise<Payment> => {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: {
      renter: true,
    },
  });

  if (!payment) {
    throw new Error('Payment not found');
  }

  return payment;
};

/**
 * Create a new payment and automatically calculate status
 */
export const createPayment = async (input: CreatePaymentInput): Promise<Payment> => {
  // Verify renter exists
  const renter = await prisma.renter.findUnique({
    where: { id: input.renterId },
  });

  if (!renter) {
    throw new Error('Renter not found');
  }

  // Use provided date or default to now
  // Convert date string to Date object if needed
  // For date strings like "2025-11-03", treat as local date not UTC
  let paymentDate: Date;
  if (input.date) {
    if (typeof input.date === 'string' && input.date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      // Date-only string format (YYYY-MM-DD) - treat as local date
      const [year, month, day] = input.date.split('-').map(Number);
      paymentDate = new Date(year, month - 1, day);
    } else {
      paymentDate = new Date(input.date);
    }
  } else {
    paymentDate = new Date();
  }
  const month = input.month || paymentDate.getMonth() + 1;
  const year = input.year || paymentDate.getFullYear();

  // Get all payments for this month/year to calculate total
  const existingPayments = await prisma.payment.findMany({
    where: {
      renterId: input.renterId,
      month,
      year,
    },
  });

  const previousTotal = existingPayments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );

  const newTotal = previousTotal + input.amount;
  const monthlyRent = parseFloat(renter.monthlyRent.toString());

  // Determine payment status
  let status: PaymentStatus;
  if (newTotal >= monthlyRent) {
    status = 'PAID';
  } else if (newTotal > 0) {
    status = 'PARTIAL';
  } else {
    status = 'PENDING';
  }

  // Create payment
  const payment = await prisma.payment.create({
    data: {
      renterId: input.renterId,
      amount: new Prisma.Decimal(input.amount),
      date: paymentDate,
      month,
      year,
      status,
      notes: input.notes,
    },
    include: {
      renter: true,
    },
  });

  // Update all payments for this month with correct status
  await updatePaymentStatusForMonth(input.renterId, month, year);

  return payment;
};

/**
 * Update payment
 */
export const updatePayment = async (
  id: string,
  input: UpdatePaymentInput
): Promise<Payment> => {
  const existingPayment = await prisma.payment.findUnique({ where: { id } });
  if (!existingPayment) {
    throw new Error('Payment not found');
  }

  const updateData: Prisma.PaymentUpdateInput = {};
  if (input.amount !== undefined) {
    updateData.amount = new Prisma.Decimal(input.amount);
  }
  if (input.date !== undefined) updateData.date = input.date;
  if (input.month !== undefined) updateData.month = input.month;
  if (input.year !== undefined) updateData.year = input.year;
  if (input.status !== undefined) updateData.status = input.status;
  if (input.notes !== undefined) updateData.notes = input.notes;

  const payment = await prisma.payment.update({
    where: { id },
    data: updateData,
    include: {
      renter: true,
    },
  });

  // Recalculate status for the month
  await updatePaymentStatusForMonth(payment.renterId, payment.month, payment.year);

  return payment;
};

/**
 * Delete payment
 */
export const deletePayment = async (id: string): Promise<void> => {
  const payment = await prisma.payment.findUnique({ where: { id } });
  if (!payment) {
    throw new Error('Payment not found');
  }

  await prisma.payment.delete({ where: { id } });

  // Recalculate status for the month
  await updatePaymentStatusForMonth(payment.renterId, payment.month, payment.year);
};

/**
 * Update payment status for all payments in a specific month
 */
const updatePaymentStatusForMonth = async (
  renterId: string,
  month: number,
  year: number
): Promise<void> => {
  const renter = await prisma.renter.findUnique({ where: { id: renterId } });
  if (!renter) return;

  const payments = await prisma.payment.findMany({
    where: { renterId, month, year },
  });

  const totalPaid = payments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );

  const monthlyRent = parseFloat(renter.monthlyRent.toString());

  let status: PaymentStatus;
  if (totalPaid >= monthlyRent) {
    status = 'PAID';
  } else if (totalPaid > 0) {
    status = 'PARTIAL';
  } else {
    status = 'PENDING';
  }

  // Update all payments for this month
  await prisma.payment.updateMany({
    where: { renterId, month, year },
    data: { status },
  });
};

/**
 * Get payment summary for a renter
 */
export const getPaymentSummary = async (renterId: string) => {
  const payments = await prisma.payment.findMany({
    where: { renterId },
    include: { renter: true },
  });

  const totalPaid = payments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );

  const paymentsByStatus = payments.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    totalPayments: payments.length,
    totalPaid,
    paymentsByStatus,
    payments,
  };
};
