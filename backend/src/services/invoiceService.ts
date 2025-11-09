/**
 * Invoice Service
 * Handles invoice, receipt, and statement generation
 */

import { prisma } from '../models/database';

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  renter: {
    id: string;
    name: string;
    phone?: string;
  };
  lineItems: Array<{
    description: string;
    period: string;
    amount: number;
  }>;
  totalAmount: number;
  amountDue: number;
  payments: Array<{
    date: string;
    amount: number;
    notes?: string;
  }>;
}

export interface ReceiptData {
  receiptNumber: string;
  receiptDate: string;
  renter: {
    id: string;
    name: string;
    phone?: string;
  };
  payment: {
    id: string;
    amount: number;
    date: string;
    period: string;
    notes?: string;
  };
}

export interface StatementData {
  statementDate: string;
  periodStart: string;
  periodEnd: string;
  renter: {
    id: string;
    name: string;
    phone?: string;
    monthlyRent: number;
  };
  transactions: Array<{
    date: string;
    type: 'charge' | 'payment';
    description: string;
    amount: number;
    balance: number;
  }>;
  openingBalance: number;
  closingBalance: number;
  totalCharges: number;
  totalPayments: number;
}

/**
 * Generate invoice for a renter for a date range
 */
export const generateInvoice = async (
  renterId: string,
  startDate: string,
  endDate: string
): Promise<InvoiceData> => {
  // Validate renter
  const renter = await prisma.renter.findUnique({
    where: { id: renterId },
  });

  if (!renter) {
    throw new Error('Renter not found');
  }

  // Parse dates
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Get all months in the range
  const months: Array<{ month: number; year: number }> = [];
  const current = new Date(start);
  while (current <= end) {
    months.push({
      month: current.getMonth() + 1,
      year: current.getFullYear(),
    });
    current.setMonth(current.getMonth() + 1);
  }

  // Get payments for this period
  const payments = await prisma.payment.findMany({
    where: {
      renterId,
      date: {
        gte: start,
        lte: end,
      },
    },
    orderBy: {
      date: 'asc',
    },
  });

  // Calculate total charges (monthly rent for each month)
  const totalCharges = months.length * parseFloat(renter.monthlyRent.toString());

  // Calculate total paid
  const totalPaid = payments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );

  // Generate line items for each month
  const lineItems = months.map(({ month, year }) => ({
    description: 'Monthly Rent',
    period: new Date(year, month - 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    }),
    amount: parseFloat(renter.monthlyRent.toString()),
  }));

  // Generate invoice number (timestamp-based)
  const invoiceNumber = `INV-${Date.now()}`;

  return {
    invoiceNumber,
    invoiceDate: new Date().toISOString(),
    dueDate: end.toISOString(),
    renter: {
      id: renter.id,
      name: renter.name,
      phone: renter.phone || undefined,
    },
    lineItems,
    totalAmount: totalCharges,
    amountDue: totalCharges - totalPaid,
    payments: payments.map((p) => ({
      date: p.date.toISOString(),
      amount: parseFloat(p.amount.toString()),
      notes: p.notes || undefined,
    })),
  };
};

/**
 * Generate receipt for a specific payment
 */
export const generateReceipt = async (paymentId: string): Promise<ReceiptData> => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      renter: true,
    },
  });

  if (!payment) {
    throw new Error('Payment not found');
  }

  const receiptNumber = `REC-${Date.now()}`;

  return {
    receiptNumber,
    receiptDate: new Date().toISOString(),
    renter: {
      id: payment.renter.id,
      name: payment.renter.name,
      phone: payment.renter.phone || undefined,
    },
    payment: {
      id: payment.id,
      amount: parseFloat(payment.amount.toString()),
      date: payment.date.toISOString(),
      period: new Date(payment.year, payment.month - 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
      notes: payment.notes || undefined,
    },
  };
};

/**
 * Generate statement for a renter for a date range
 */
export const generateStatement = async (
  renterId: string,
  startDate: string,
  endDate: string
): Promise<StatementData> => {
  // Validate renter
  const renter = await prisma.renter.findUnique({
    where: { id: renterId },
  });

  if (!renter) {
    throw new Error('Renter not found');
  }

  // Parse dates
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Get all months in the range
  const months: Array<{ month: number; year: number; date: Date }> = [];
  const current = new Date(start);
  while (current <= end) {
    months.push({
      month: current.getMonth() + 1,
      year: current.getFullYear(),
      date: new Date(current),
    });
    current.setMonth(current.getMonth() + 1);
  }

  // Get payments for this period
  const payments = await prisma.payment.findMany({
    where: {
      renterId,
      date: {
        gte: start,
        lte: end,
      },
    },
    orderBy: {
      date: 'asc',
    },
  });

  // Get previous balance (payments before start date)
  const previousPayments = await prisma.payment.findMany({
    where: {
      renterId,
      date: {
        lt: start,
      },
    },
  });

  const monthlyRent = parseFloat(renter.monthlyRent.toString());

  // Calculate how many months before start date
  const renterCreatedAt = renter.createdAt;
  let monthsBeforeStart = 0;
  if (renterCreatedAt < start) {
    const yearsDiff = start.getFullYear() - renterCreatedAt.getFullYear();
    const monthsDiff = start.getMonth() - renterCreatedAt.getMonth();
    monthsBeforeStart = yearsDiff * 12 + monthsDiff;
  }

  const previousCharges = monthsBeforeStart * monthlyRent;
  const previousPaymentsTotal = previousPayments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );
  const openingBalance = previousCharges - previousPaymentsTotal;

  // Build transactions array
  const transactions: StatementData['transactions'] = [];
  let runningBalance = openingBalance;

  // Add charges for each month
  months.forEach(({ month, year, date }) => {
    runningBalance += monthlyRent;
    transactions.push({
      date: date.toISOString(),
      type: 'charge',
      description: `Rent for ${new Date(year, month - 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })}`,
      amount: monthlyRent,
      balance: runningBalance,
    });
  });

  // Add payments
  payments.forEach((payment) => {
    const paymentAmount = parseFloat(payment.amount.toString());
    runningBalance -= paymentAmount;
    const paymentIndex = transactions.findIndex(
      (t) => new Date(t.date) > payment.date
    );
    const transaction = {
      date: payment.date.toISOString(),
      type: 'payment' as const,
      description: `Payment received${payment.notes ? ` - ${payment.notes}` : ''}`,
      amount: paymentAmount,
      balance: runningBalance,
    };
    if (paymentIndex >= 0) {
      transactions.splice(paymentIndex, 0, transaction);
    } else {
      transactions.push(transaction);
    }
  });

  // Recalculate balances in order
  runningBalance = openingBalance;
  transactions.forEach((t) => {
    if (t.type === 'charge') {
      runningBalance += t.amount;
    } else {
      runningBalance -= t.amount;
    }
    t.balance = runningBalance;
  });

  const totalCharges = months.length * monthlyRent;
  const totalPayments = payments.reduce(
    (sum, p) => sum + parseFloat(p.amount.toString()),
    0
  );

  return {
    statementDate: new Date().toISOString(),
    periodStart: start.toISOString(),
    periodEnd: end.toISOString(),
    renter: {
      id: renter.id,
      name: renter.name,
      phone: renter.phone || undefined,
      monthlyRent,
    },
    transactions,
    openingBalance,
    closingBalance: runningBalance,
    totalCharges,
    totalPayments,
  };
};
