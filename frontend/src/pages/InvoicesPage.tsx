/**
 * Invoices Page
 * Generate invoices, receipts, and statements
 */

import { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import type { Renter, Payment } from '../types';
import { DocumentTextIcon, ReceiptPercentIcon, DocumentChartBarIcon } from '@heroicons/react/24/outline';

const InvoicesPage: React.FC = () => {
  const [renters, setRenters] = useState<Renter[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  // Invoice form state
  const [invoiceForm, setInvoiceForm] = useState({
    renterId: '',
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  // Receipt form state
  const [receiptForm, setReceiptForm] = useState({
    paymentId: '',
  });

  // Statement form state
  const [statementForm, setStatementForm] = useState({
    renterId: '',
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  const [activeTab, setActiveTab] = useState<'invoice' | 'receipt' | 'statement'>('invoice');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      console.log('InvoicesPage: Loading data...');
      const [rentersData, paymentsData] = await Promise.all([
        apiClient.getRenters(),
        apiClient.getPayments(),
      ]);
      console.log('InvoicesPage: Loaded renters:', rentersData.length, 'payments:', paymentsData.length);
      setRenters(rentersData);
      setPayments(paymentsData);
    } catch (error) {
      console.error('InvoicesPage: Failed to load data:', error);
      setError('Failed to load data. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const generateInvoice = async () => {
    console.log('=== INVOICE GENERATION START ===');
    console.log('Current invoiceForm:', invoiceForm);
    setError(null);
    setResult(null);
    try {
      console.log('Generating invoice for renter:', invoiceForm.renterId, 'dates:', invoiceForm.startDate, '-', invoiceForm.endDate);
      
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found!');
        setError('Not authenticated');
        return;
      }
      console.log('Token exists:', token.substring(0, 20) + '...');
      
      const url = `http://localhost:5001/api/invoices/invoice/${invoiceForm.renterId}?startDate=${invoiceForm.startDate}&endDate=${invoiceForm.endDate}`;
      console.log('Fetching invoice from:', url);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('Invoice response status:', response.status);
      console.log('Invoice response ok?:', response.ok);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Invoice error response:', errorText);
        throw new Error(`Failed to generate invoice: ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Invoice data received:', data);
      console.log('Invoice data type:', typeof data);
      console.log('Setting result with data...');
      setResult(data);
      console.log('Result set successfully!');
      console.log('=== INVOICE GENERATION END ===');
    } catch (err: any) {
      console.error('=== INVOICE GENERATION ERROR ===');
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
      setError(err.message || 'Failed to generate invoice');
      console.error('Invoice generation error:', err);
    }
  };

  const generateReceipt = async () => {
    console.log('=== RECEIPT GENERATION START ===');
    console.log('Current receiptForm:', receiptForm);
    setError(null);
    setResult(null);
    try {
      console.log('Generating receipt for payment:', receiptForm.paymentId);
      
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No token found!');
        setError('Not authenticated');
        return;
      }
      console.log('Token exists:', token.substring(0, 20) + '...');
      
      const url = `http://localhost:5001/api/invoices/receipt/${receiptForm.paymentId}`;
      console.log('Fetching receipt from:', url);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('Receipt response status:', response.status);
      console.log('Receipt response ok?:', response.ok);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Receipt error response:', errorText);
        throw new Error(`Failed to generate receipt: ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Receipt data received:', data);
      console.log('Receipt data type:', typeof data);
      console.log('Setting result with data...');
      setResult(data);
      console.log('Result set successfully!');
      console.log('=== RECEIPT GENERATION END ===');
    } catch (err: any) {
      console.error('=== RECEIPT GENERATION ERROR ===');
      console.error('Error message:', err.message);
      console.error('Error stack:', err.stack);
      setError(err.message || 'Failed to generate receipt');
      console.error('Receipt generation error:', err);
    }
  };

  const generateStatement = async () => {
    setError(null);
    setResult(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Not authenticated');
        return;
      }
      
      const response = await fetch(
        `http://localhost:5001/api/invoices/statement/${statementForm.renterId}?startDate=${statementForm.startDate}&endDate=${statementForm.endDate}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to generate statement: ${errorText}`);
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to generate statement');
      console.error('Statement generation error:', err);
    }
  };

  const printDocument = () => {
    window.print();
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (error && !result) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Invoices & Receipts</h1>
        <div className="card bg-red-50 border-red-200">
          <p className="text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Print-specific styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-document, #printable-document * {
            visibility: visible;
          }
          #printable-document {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
      
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 print:hidden">Invoices & Receipts</h1>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 print:hidden">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => {
              setActiveTab('invoice');
              setResult(null);
              setError(null);
            }}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'invoice'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <DocumentTextIcon className="h-5 w-5 inline mr-2" />
            Generate Invoice
          </button>
          <button
            onClick={() => {
              setActiveTab('receipt');
              setResult(null);
              setError(null);
            }}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'receipt'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <ReceiptPercentIcon className="h-5 w-5 inline mr-2" />
            Generate Receipt
          </button>
          <button
            onClick={() => {
              setActiveTab('statement');
              setResult(null);
              setError(null);
            }}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'statement'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <DocumentChartBarIcon className="h-5 w-5 inline mr-2" />
            Generate Statement
          </button>
        </nav>
      </div>

      {/* Invoice Tab */}
      {activeTab === 'invoice' && (
        <div className="card print:hidden">
          <h2 className="text-xl font-bold mb-4">Generate Invoice</h2>
          <p className="text-gray-600 mb-4">
            Create an invoice for a renter showing charges and payments for a specific period.
          </p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Renter *
              </label>
              <select
                value={invoiceForm.renterId}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, renterId: e.target.value })}
                className="input"
              >
                <option value="">Select renter...</option>
                {renters.map((renter) => (
                  <option key={renter.id} value={renter.id}>
                    {renter.name} - ${Number(renter.monthlyRent).toFixed(2)}/month
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={invoiceForm.startDate}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, startDate: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date *
                </label>
                <input
                  type="date"
                  value={invoiceForm.endDate}
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, endDate: e.target.value })}
                  className="input"
                />
              </div>
            </div>

            <button
              onClick={generateInvoice}
              disabled={!invoiceForm.renterId}
              className="btn-primary"
            >
              Generate Invoice
            </button>
          </div>
        </div>
      )}

      {/* Receipt Tab */}
      {activeTab === 'receipt' && (
        <div className="card print:hidden">
          <h2 className="text-xl font-bold mb-4">Generate Receipt</h2>
          <p className="text-gray-600 mb-4">
            Create a receipt for a specific payment transaction.
          </p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment *
              </label>
              <select
                value={receiptForm.paymentId}
                onChange={(e) => setReceiptForm({ ...receiptForm, paymentId: e.target.value })}
                className="input"
              >
                <option value="">Select payment...</option>
                {payments.map((payment) => (
                  <option key={payment.id} value={payment.id}>
                    {payment.renter?.name || `Renter ID: ${payment.renterId}`} - ${Number(payment.amount).toFixed(2)} on{' '}
                    {new Date(payment.date).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={generateReceipt}
              disabled={!receiptForm.paymentId}
              className="btn-primary"
            >
              Generate Receipt
            </button>
          </div>
        </div>
      )}

      {/* Statement Tab */}
      {activeTab === 'statement' && (
        <div className="card print:hidden">
          <h2 className="text-xl font-bold mb-4">Generate Statement</h2>
          <p className="text-gray-600 mb-4">
            Create a detailed account statement showing all charges and payments.
          </p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Renter *
              </label>
              <select
                value={statementForm.renterId}
                onChange={(e) => setStatementForm({ ...statementForm, renterId: e.target.value })}
                className="input"
              >
                <option value="">Select renter...</option>
                {renters.map((renter) => (
                  <option key={renter.id} value={renter.id}>
                    {renter.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={statementForm.startDate}
                  onChange={(e) => setStatementForm({ ...statementForm, startDate: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date *
                </label>
                <input
                  type="date"
                  value={statementForm.endDate}
                  onChange={(e) => setStatementForm({ ...statementForm, endDate: e.target.value })}
                  className="input"
                />
              </div>
            </div>

            <button
              onClick={generateStatement}
              disabled={!statementForm.renterId}
              className="btn-primary"
            >
              Generate Statement
            </button>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="card bg-red-50 border-red-200 print:hidden">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="card print:shadow-none" id="printable-document">
          <div className="flex justify-between items-start mb-6 print:mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {result.invoiceNumber && 'INVOICE'}
                {result.receiptNumber && 'PAYMENT RECEIPT'}
                {result.statementDate && 'ACCOUNT STATEMENT'}
              </h2>
              <p className="text-gray-600 mt-1">
                {result.invoiceNumber && `Invoice #${result.invoiceNumber}`}
                {result.receiptNumber && `Receipt #${result.receiptNumber}`}
                {result.statementDate && `Period: ${new Date(result.periodStart).toLocaleDateString()} - ${new Date(result.periodEnd).toLocaleDateString()}`}
              </p>
            </div>
            <button onClick={printDocument} className="btn-secondary print:hidden">
              Print / Save as PDF
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Renter Information</h3>
              <p className="text-gray-900">{result.renter?.name}</p>
              {result.renter?.phone && <p className="text-gray-600">{result.renter.phone}</p>}
            </div>
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Date Information</h3>
              {result.invoiceDate && (
                <p className="text-gray-600">
                  Issued: {new Date(result.invoiceDate).toLocaleDateString()}
                </p>
              )}
              {result.dueDate && (
                <p className="text-gray-600">
                  Due Date: {new Date(result.dueDate).toLocaleDateString()}
                </p>
              )}
              {result.receiptDate && (
                <p className="text-gray-600">
                  Receipt Date: {new Date(result.receiptDate).toLocaleDateString()}
                </p>
              )}
              {result.payment?.date && (
                <p className="text-gray-600">
                  Payment Date: {new Date(result.payment.date).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>

          {/* Invoice Details */}
          {result.invoiceNumber && (
            <>
              <div className="mb-6">
                <h3 className="font-semibold text-gray-700 mb-3">Charges</h3>
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Period
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Description
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {result.lineItems.map((item: any, idx: number) => (
                      <tr key={idx}>
                        <td className="px-4 py-2 text-sm">{item.period}</td>
                        <td className="px-4 py-2 text-sm">{item.description}</td>
                        <td className="px-4 py-2 text-sm text-right">
                          ${item.amount.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {result.payments && result.payments.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-700 mb-3">Payments Received</h3>
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Date
                        </th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                          Notes
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {result.payments.map((payment: any, idx: number) => (
                        <tr key={idx}>
                          <td className="px-4 py-2 text-sm">
                            {new Date(payment.date).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-2 text-sm">{payment.notes || 'Payment'}</td>
                          <td className="px-4 py-2 text-sm text-right text-green-600">
                            -${Number(payment.amount).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="border-t pt-4">
                <div className="flex justify-end space-y-2">
                  <div className="w-64">
                    <div className="flex justify-between mb-2">
                      <span className="font-medium">Total Charges:</span>
                      <span>${Number(result.totalAmount || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mb-2 text-green-600">
                      <span className="font-medium">Total Paid:</span>
                      <span>-${Number((result.totalAmount || 0) - (result.amountDue || 0)).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Amount Due:</span>
                      <span className={result.amountDue > 0 ? 'text-red-600' : 'text-green-600'}>
                        ${Number(result.amountDue || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Receipt Details */}
          {result.receiptNumber && (
            <>
              <div className="bg-gray-50 p-6 rounded-lg mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Payment Amount</p>
                    <p className="text-2xl font-bold text-green-600">
                      ${Number(result.payment?.amount || 0).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Payment Period</p>
                    <p className="text-lg">{result.payment?.period || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-700 mb-2">Payment Notes</h3>
                <p className="text-gray-600">{result.payment?.notes || 'No additional notes'}</p>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-gray-600">
                  This receipt confirms payment received on{' '}
                  {new Date(result.payment?.date || result.receiptDate).toLocaleDateString()}.
                </p>
              </div>
            </>
          )}

          {/* Statement Details */}
          {result.statementDate && (
            <>
              <div className="mb-6">
                <h3 className="font-semibold text-gray-700 mb-3">Transaction History</h3>
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        Description
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Charges
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Payments
                      </th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                        Balance
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {result.transactions?.map((transaction: any, idx: number) => (
                      <tr key={idx}>
                        <td className="px-4 py-2 text-sm">
                          {new Date(transaction.date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-2 text-sm">{transaction.description}</td>
                        <td className="px-4 py-2 text-sm text-right">
                          {transaction.type === 'charge' && `$${Number(transaction.amount).toFixed(2)}`}
                        </td>
                        <td className="px-4 py-2 text-sm text-right text-green-600">
                          {transaction.type === 'payment' && `$${Number(transaction.amount).toFixed(2)}`}
                        </td>
                        <td className="px-4 py-2 text-sm text-right font-medium">
                          ${Number(transaction.balance).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-end">
                  <div className="w-64">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Current Balance:</span>
                      <span className={result.currentBalance > 0 ? 'text-red-600' : 'text-green-600'}>
                        ${Number(result.currentBalance || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
      </div>
    </>
  );
};

export default InvoicesPage;
