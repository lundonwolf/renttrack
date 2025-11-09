/**
 * Renter Service
 * Handles business logic for renter management
 */

import { prisma } from '../models/database';
import { Renter, Prisma } from '@prisma/client';

export interface CreateRenterInput {
  name: string;
  phone?: string;
  monthlyRent: number;
  notes?: string;
}

export interface UpdateRenterInput {
  name?: string;
  phone?: string;
  monthlyRent?: number;
  notes?: string;
  active?: boolean;
}

/**
 * Get all renters with optional filters
 */
export const getAllRenters = async (activeOnly: boolean = false): Promise<Renter[]> => {
  const where: Prisma.RenterWhereInput = activeOnly ? { active: true } : {};

  return await prisma.renter.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { payments: true },
      },
    },
  });
};

/**
 * Get renter by ID with payment history
 */
export const getRenterById = async (id: string) => {
  const renter = await prisma.renter.findUnique({
    where: { id },
    include: {
      payments: {
        orderBy: { date: 'desc' },
      },
    },
  });

  if (!renter) {
    throw new Error('Renter not found');
  }

  return renter;
};

/**
 * Create a new renter
 */
export const createRenter = async (input: CreateRenterInput): Promise<Renter> => {
  return await prisma.renter.create({
    data: {
      name: input.name,
      phone: input.phone,
      monthlyRent: new Prisma.Decimal(input.monthlyRent),
      notes: input.notes,
    },
  });
};

/**
 * Update renter
 */
export const updateRenter = async (
  id: string,
  input: UpdateRenterInput
): Promise<Renter> => {
  // Check if renter exists
  const existingRenter = await prisma.renter.findUnique({ where: { id } });
  if (!existingRenter) {
    throw new Error('Renter not found');
  }

  // Prepare update data
  const updateData: Prisma.RenterUpdateInput = {};
  if (input.name !== undefined) updateData.name = input.name;
  if (input.phone !== undefined) updateData.phone = input.phone;
  if (input.monthlyRent !== undefined) {
    updateData.monthlyRent = new Prisma.Decimal(input.monthlyRent);
  }
  if (input.notes !== undefined) updateData.notes = input.notes;
  if (input.active !== undefined) updateData.active = input.active;

  return await prisma.renter.update({
    where: { id },
    data: updateData,
  });
};

/**
 * Delete renter (hard delete - removes from database)
 */
export const deleteRenter = async (id: string): Promise<void> => {
  const renter = await prisma.renter.findUnique({ where: { id } });
  if (!renter) {
    throw new Error('Renter not found');
  }

  // Hard delete - actually remove from database
  await prisma.renter.delete({
    where: { id },
  });
};

/**
 * Calculate outstanding balance for a renter in a specific month/year
 */
export const getOutstandingBalance = async (
  renterId: string,
  month: number,
  year: number
): Promise<number> => {
  const renter = await prisma.renter.findUnique({ where: { id: renterId } });
  if (!renter) {
    throw new Error('Renter not found');
  }

  // Get all payments for this month/year
  const payments = await prisma.payment.findMany({
    where: {
      renterId,
      month,
      year,
    },
  });

  // Calculate total paid
  const totalPaid = payments.reduce(
    (sum, payment) => sum + parseFloat(payment.amount.toString()),
    0
  );

  // Calculate outstanding balance
  const monthlyRent = parseFloat(renter.monthlyRent.toString());
  return Math.max(0, monthlyRent - totalPaid);
};

/**
 * Get renter's payment status for current month
 */
export const getRenterCurrentStatus = async (renterId: string) => {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const renter = await getRenterById(renterId);
  const outstanding = await getOutstandingBalance(renterId, currentMonth, currentYear);

  const monthlyRent = parseFloat(renter.monthlyRent.toString());

  return {
    renter,
    currentMonth,
    currentYear,
    monthlyRent,
    outstanding,
    paid: monthlyRent - outstanding,
    status: outstanding === 0 ? 'PAID' : outstanding < monthlyRent ? 'PARTIAL' : 'PENDING',
  };
};
