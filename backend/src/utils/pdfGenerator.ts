/**
 * PDF Generation Utility
 * Generates PDF receipts and invoices using PDFKit
 */

import PDFDocument from 'pdfkit';
import { Payment, Renter } from '@prisma/client';

/**
 * Format currency for display
 */
const formatCurrency = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
};

/**
 * Format date for display
 */
const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Generate receipt PDF for a payment
 */
export const generateReceipt = async (
  payment: Payment & { renter: Renter }
): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      // Collect PDF data
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc
        .fontSize(20)
        .text('RENT PAYMENT RECEIPT', { align: 'center' })
        .moveDown();

      // Receipt details
      doc.fontSize(10).text(`Receipt #: ${payment.id}`, { align: 'right' });
      doc.text(`Date: ${formatDate(payment.date)}`, { align: 'right' });
      doc.moveDown();

      // Divider
      doc
        .strokeColor('#aaaaaa')
        .lineWidth(1)
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke();
      doc.moveDown();

      // Payment details
      doc.fontSize(12).text('PAYMENT DETAILS', { underline: true });
      doc.moveDown(0.5);

      doc.fontSize(10);
      doc.text(`Renter: ${payment.renter.name}`);
      if (payment.renter.phone) {
        doc.text(`Phone: ${payment.renter.phone}`);
      }
      doc.moveDown();

      doc.text(`Payment Period: ${getMonthName(payment.month)} ${payment.year}`);
      doc.text(`Amount Paid: ${formatCurrency(parseFloat(payment.amount.toString()))}`, {
        continued: false,
      });
      doc.text(`Payment Status: ${payment.status}`);
      
      if (payment.notes) {
        doc.moveDown(0.5);
        doc.text(`Notes: ${payment.notes}`);
      }

      doc.moveDown();

      // Monthly rent info
      const monthlyRent = parseFloat(payment.renter.monthlyRent.toString());
      const amountPaid = parseFloat(payment.amount.toString());
      const remaining = Math.max(0, monthlyRent - amountPaid);

      doc.text(`Monthly Rent: ${formatCurrency(monthlyRent)}`);
      if (remaining > 0) {
        doc.fillColor('red')
          .text(`Remaining Balance: ${formatCurrency(remaining)}`)
          .fillColor('black');
      } else {
        doc.fillColor('green')
          .text('Balance: PAID IN FULL')
          .fillColor('black');
      }

      // Footer
      doc.moveDown(2);
      doc
        .strokeColor('#aaaaaa')
        .lineWidth(1)
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke();
      doc.moveDown();

      doc
        .fontSize(8)
        .fillColor('#666666')
        .text('Thank you for your payment!', { align: 'center' });
      doc.text('Please keep this receipt for your records.', { align: 'center' });

      // Finalize PDF
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Generate invoice PDF for outstanding rent
 */
export const generateInvoice = async (
  renter: Renter,
  month: number,
  year: number,
  amountDue: number,
  payments: Payment[] = []
): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc
        .fontSize(20)
        .text('RENT INVOICE', { align: 'center' })
        .moveDown();

      // Invoice details
      const invoiceDate = new Date();
      doc.fontSize(10).text(`Invoice Date: ${formatDate(invoiceDate)}`, { align: 'right' });
      doc.text(`Due Date: ${formatDate(getMonthEnd(month, year))}`, { align: 'right' });
      doc.moveDown();

      // Divider
      doc
        .strokeColor('#aaaaaa')
        .lineWidth(1)
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke();
      doc.moveDown();

      // Renter information
      doc.fontSize(12).text('BILL TO:', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(10);
      doc.text(renter.name);
      if (renter.phone) {
        doc.text(`Phone: ${renter.phone}`);
      }
      doc.moveDown();

      // Invoice details
      doc.fontSize(12).text('INVOICE DETAILS:', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(10);
      doc.text(`Billing Period: ${getMonthName(month)} ${year}`);
      doc.text(`Monthly Rent: ${formatCurrency(parseFloat(renter.monthlyRent.toString()))}`);
      doc.moveDown();

      // Payments made
      if (payments.length > 0) {
        doc.fontSize(12).text('PAYMENTS RECEIVED:', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(10);

        payments.forEach((payment) => {
          doc.text(
            `${formatDate(payment.date)}: ${formatCurrency(parseFloat(payment.amount.toString()))}`
          );
        });

        const totalPaid = payments.reduce(
          (sum, p) => sum + parseFloat(p.amount.toString()),
          0
        );
        doc.moveDown(0.5);
        doc.text(`Total Paid: ${formatCurrency(totalPaid)}`);
        doc.moveDown();
      }

      // Amount due
      doc.moveDown();
      doc
        .fontSize(14)
        .fillColor('red')
        .text(`AMOUNT DUE: ${formatCurrency(amountDue)}`, { align: 'center' });
      doc.fillColor('black');
      doc.moveDown();

      // Payment instructions
      doc.fontSize(10).text('Please make payment by the due date.', { align: 'center' });

      if (renter.notes) {
        doc.moveDown();
        doc.fontSize(8).fillColor('#666666').text(`Notes: ${renter.notes}`);
      }

      // Footer
      doc.moveDown(2);
      doc
        .strokeColor('#aaaaaa')
        .lineWidth(1)
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke();
      doc.moveDown();

      doc
        .fontSize(8)
        .fillColor('#666666')
        .text('Thank you for your prompt payment.', { align: 'center' });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Helper: Get month name from number
 */
const getMonthName = (month: number): string => {
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return months[month - 1] || 'Unknown';
};

/**
 * Helper: Get last day of month
 */
const getMonthEnd = (month: number, year: number): Date => {
  return new Date(year, month, 0);
};
