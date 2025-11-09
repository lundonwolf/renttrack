/**
 * Report Service
 * Handles business logic for generating reports and statistics
 */

import { prisma } from '../models/database';
import { PaymentStatus } from '@prisma/client';
import { startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';

export interface ReportFilters {
  startDate?: Date;
  endDate?: Date;
  renterId?: string;
}

export interface MonthlySummary {
  month: number;
  year: number;
  totalCollected: number;
  expectedRevenue: number;
  outstandingBalance: number;
  paymentCount: number;
}

/**
 * Get overall summary statistics
 */
export const getSummaryStatistics = async (filters?: ReportFilters) => {
  const where: any = {};
  
  if (filters?.startDate || filters?.endDate) {
    where.date = {};
    if (filters.startDate) where.date.gte = filters.startDate;
    if (filters.endDate) where.date.lte = filters.endDate;
  }
  
  if (filters?.renterId) {
    where.renterId = filters.renterId;
  }

  // Get all payments matching filters
  const payments = await prisma.payment.findMany({
    where,
    include: { renter: true },
  });

  // Get all active renters
  const renters = await prisma.renter.findMany({
    where: { active: true },
  });

  // Calculate totals
  const totalCollected = payments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );

  const totalExpected = renters.reduce(
    (sum, r) => sum + parseFloat(r.monthlyRent.toString()),
    0
  );

  // Group by status
  const paymentsByStatus = payments.reduce((acc, p) => {
    const status = p.status as string;
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate outstanding for current month
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const currentMonthPayments = await prisma.payment.findMany({
    where: {
      month: currentMonth,
      year: currentYear,
    },
  });

  const currentMonthCollected = currentMonthPayments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );

  const currentMonthOutstanding = totalExpected - currentMonthCollected;

  return {
    totalCollected,
    totalExpected,
    currentMonthCollected,
    currentMonthOutstanding: Math.max(0, currentMonthOutstanding),
    totalPayments: payments.length,
    activeRenters: renters.length,
    paymentsByStatus,
  };
};

/**
 * Get monthly breakdown of payments
 */
export const getMonthlyBreakdown = async (
  year?: number
): Promise<MonthlySummary[]> => {
  const targetYear = year || new Date().getFullYear();

  const payments = await prisma.payment.findMany({
    where: { year: targetYear },
    include: { renter: true },
  });

  // Get all renters for expected revenue calculation
  const renters = await prisma.renter.findMany({
    where: { active: true },
  });

  const expectedMonthlyRevenue = renters.reduce(
    (sum, r) => sum + parseFloat(r.monthlyRent.toString()),
    0
  );

  // Group by month
  const monthlyData: Record<number, MonthlySummary> = {};

  for (let month = 1; month <= 12; month++) {
    const monthPayments = payments.filter((p) => p.month === month);
    const totalCollected = monthPayments.reduce(
      (sum, p) => sum + parseFloat(p.amount.toString()),
      0
    );

    monthlyData[month] = {
      month,
      year: targetYear,
      totalCollected,
      expectedRevenue: expectedMonthlyRevenue,
      outstandingBalance: Math.max(0, expectedMonthlyRevenue - totalCollected),
      paymentCount: monthPayments.length,
    };
  }

  return Object.values(monthlyData);
};

/**
 * Get payment history for a specific renter
 */
export const getRenterPaymentHistory = async (renterId: string) => {
  const renter = await prisma.renter.findUnique({
    where: { id: renterId },
  });

  if (!renter) {
    throw new Error('Renter not found');
  }

  const payments = await prisma.payment.findMany({
    where: { renterId },
    orderBy: { date: 'desc' },
  });

  const totalPaid = payments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );

  // Calculate current month outstanding
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const currentMonthPayments = payments.filter(
    (p) => p.month === currentMonth && p.year === currentYear
  );

  const currentMonthPaid = currentMonthPayments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );

  const monthlyRent = parseFloat(renter.monthlyRent.toString());
  const currentOutstanding = Math.max(0, monthlyRent - currentMonthPaid);

  return {
    renter: {
      id: renter.id,
      name: renter.name,
      phone: renter.phone,
      monthlyRent: monthlyRent,
    },
    totalPaid,
    totalPayments: payments.length,
    currentMonthPaid,
    currentOutstanding,
    payments,
  };
};

/**
 * Get outstanding balances for all renters
 */
export const getOutstandingBalances = async (month?: number, year?: number) => {
  const now = new Date();
  const targetMonth = month || now.getMonth() + 1;
  const targetYear = year || now.getFullYear();

  const renters = await prisma.renter.findMany({
    where: { active: true },
    include: {
      payments: {
        where: {
          month: targetMonth,
          year: targetYear,
        },
      },
    },
  });

  return renters.map((renter) => {
    const totalPaid = renter.payments.reduce(
      (sum, p) => sum + parseFloat(p.amount.toString()),
      0
    );

    const monthlyRent = parseFloat(renter.monthlyRent.toString());
    const outstanding = Math.max(0, monthlyRent - totalPaid);

    return {
      renterId: renter.id,
      renterName: renter.name,
      monthlyRent,
      paid: totalPaid,
      outstanding,
      status: outstanding === 0 ? 'PAID' : totalPaid > 0 ? 'PARTIAL' : 'PENDING',
    };
  });
};

/**
 * Export data to CSV format
 */
export const exportToCSV = async (filters?: ReportFilters): Promise<string> => {
  const payments = await prisma.payment.findMany({
    where: {
      ...(filters?.renterId && { renterId: filters.renterId }),
      ...(filters?.startDate && { date: { gte: filters.startDate } }),
      ...(filters?.endDate && { date: { lte: filters.endDate } }),
    },
    include: { renter: true },
    orderBy: { date: 'desc' },
  });

  // CSV header
  const headers = ['Date', 'Renter', 'Amount', 'Month', 'Year', 'Status', 'Notes'];
  const rows = payments.map((p) => [
    p.date.toISOString().split('T')[0],
    p.renter.name,
    p.amount.toString(),
    p.month.toString(),
    p.year.toString(),
    p.status,
    p.notes || '',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
};
