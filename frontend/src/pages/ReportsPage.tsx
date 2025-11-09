/**
 * Reports Page - Full Implementation
 */

import { useState, useEffect } from 'react';
import api from '../services/api';
import type { MonthlySummary, OutstandingBalance, Renter } from '../types';

const ReportsPage: React.FC = () => {
  const [monthlyData, setMonthlyData] = useState<MonthlySummary[]>([]);
  const [outstandingBalances, setOutstandingBalances] = useState<OutstandingBalance[]>([]);
  const [renters, setRenters] = useState<Renter[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [selectedYear]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [monthly, outstanding, rentersData] = await Promise.all([
        api.getMonthlyBreakdown(selectedYear),
        api.getOutstandingBalances(),
        api.getRenters(true),
      ]);
      setMonthlyData(monthly);
      setOutstandingBalances(outstanding);
      setRenters(rentersData);
    } catch (err) {
      setError('Failed to load reports');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/reports/export?year=${selectedYear}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rent-payments-${selectedYear}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Failed to export data');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getMonthName = (month: number) => {
    return new Date(2000, month - 1).toLocaleDateString('en-US', { month: 'long' });
  };

  const calculateTotals = () => {
    return monthlyData.reduce(
      (acc, month) => ({
        collected: acc.collected + month.totalCollected,
        expected: acc.expected + month.expectedRevenue,
        outstanding: acc.outstanding + month.outstandingBalance,
      }),
      { collected: 0, expected: 0, outstanding: 0 }
    );
  };

  const totalOutstanding = outstandingBalances.reduce(
    (sum, balance) => sum + balance.outstanding,
    0
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-600">Loading reports...</div>
      </div>
    );
  }

  const totals = calculateTotals();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">View financial summaries and export data</p>
        </div>
        <div className="flex gap-3">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {[2025, 2024, 2023].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <button onClick={handleExportCSV} className="btn-secondary">
            📥 Export CSV
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Year Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Total Collected ({selectedYear})</p>
          <p className="text-3xl font-bold text-green-600">{formatCurrency(totals.collected)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Expected Revenue ({selectedYear})</p>
          <p className="text-3xl font-bold text-blue-600">{formatCurrency(totals.expected)}</p>
        </div>
        <div className="card">
          <p className="text-sm text-gray-600 mb-1">Collection Rate</p>
          <p className="text-3xl font-bold text-indigo-600">
            {totals.expected > 0 ? Math.round((totals.collected / totals.expected) * 100) : 0}%
          </p>
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Monthly Revenue ({selectedYear})</h2>
        <div className="space-y-3">
          {monthlyData.map((month) => {
            const maxAmount = Math.max(...monthlyData.map(m => Math.max(m.totalCollected, m.expectedRevenue)));
            const collectedWidth = maxAmount > 0 ? (month.totalCollected / maxAmount) * 100 : 0;
            const expectedWidth = maxAmount > 0 ? (month.expectedRevenue / maxAmount) * 100 : 0;
            
            return (
              <div key={month.month} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700">
                    {new Date(2000, month.month - 1).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                  <span className="text-gray-600">
                    {formatCurrency(month.totalCollected)} / {formatCurrency(month.expectedRevenue)}
                  </span>
                </div>
                <div className="relative h-8 bg-gray-100 rounded overflow-hidden">
                  {/* Expected (background bar) */}
                  <div 
                    className="absolute h-full bg-blue-200 transition-all duration-300"
                    style={{ width: `${expectedWidth}%` }}
                  />
                  {/* Collected (foreground bar) */}
                  <div 
                    className="absolute h-full bg-green-500 transition-all duration-300"
                    style={{ width: `${collectedWidth}%` }}
                  />
                  {/* Percentage label */}
                  <div className="absolute inset-0 flex items-center px-3">
                    <span className="text-xs font-semibold text-gray-700">
                      {month.expectedRevenue > 0 ? Math.round((month.totalCollected / month.expectedRevenue) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-gray-600">Collected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-200 rounded"></div>
            <span className="text-gray-600">Expected</span>
          </div>
        </div>
      </div>

      {/* Outstanding Balances */}
      {outstandingBalances.length > 0 && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Current Outstanding Balances</h2>
            <span className="text-2xl font-bold text-red-600">
              {formatCurrency(totalOutstanding)}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Renter
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Monthly Rent
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Paid
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Outstanding
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {outstandingBalances.map((balance) => (
                  <tr key={balance.renterId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {balance.renterName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-600">
                      {formatCurrency(balance.monthlyRent)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600 font-semibold">
                      {formatCurrency(balance.paid)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600 font-semibold">
                      {formatCurrency(balance.outstanding)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          balance.status === 'PAID'
                            ? 'bg-green-100 text-green-800'
                            : balance.status === 'PARTIAL'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {balance.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Monthly Breakdown */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Monthly Breakdown - {selectedYear}
        </h2>
        {monthlyData.length === 0 ? (
          <p className="text-center text-gray-600 py-8">No data available for {selectedYear}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Month
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Expected
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Collected
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Outstanding
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payments
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Collection %
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {monthlyData.map((month) => {
                  const collectionRate =
                    month.expectedRevenue > 0
                      ? (month.totalCollected / month.expectedRevenue) * 100
                      : 0;
                  return (
                    <tr key={`${month.year}-${month.month}`} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {getMonthName(month.month)} {month.year}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-600">
                        {formatCurrency(month.expectedRevenue)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600 font-semibold">
                        {formatCurrency(month.totalCollected)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600 font-semibold">
                        {formatCurrency(month.outstandingBalance)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-600">
                        {month.paymentCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                        <span
                          className={`font-semibold ${
                            collectionRate >= 100
                              ? 'text-green-600'
                              : collectionRate >= 75
                              ? 'text-yellow-600'
                              : 'text-red-600'
                          }`}
                        >
                          {collectionRate.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr className="font-bold">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Total</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                    {formatCurrency(totals.expected)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600">
                    {formatCurrency(totals.collected)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600">
                    {formatCurrency(totals.outstanding)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-gray-900">
                    {monthlyData.reduce((sum, m) => sum + m.paymentCount, 0)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                    <span
                      className={`font-bold ${
                        totals.expected > 0 && totals.collected >= totals.expected
                          ? 'text-green-600'
                          : 'text-yellow-600'
                      }`}
                    >
                      {totals.expected > 0
                        ? ((totals.collected / totals.expected) * 100).toFixed(1)
                        : 0}
                      %
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Active Renters Summary */}
      {renters.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Active Renters</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {renters.map((renter) => (
              <div key={renter.id} className="p-4 bg-gray-50 rounded-lg">
                <p className="font-semibold text-gray-900">{renter.name}</p>
                <p className="text-2xl font-bold text-indigo-600 mt-1">
                  {formatCurrency(renter.monthlyRent)}
                  <span className="text-sm text-gray-500 font-normal">/month</span>
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t">
            <p className="text-lg font-semibold text-gray-900">
              Total Monthly Revenue:{' '}
              <span className="text-indigo-600">
                {formatCurrency(renters.reduce((sum, r) => sum + r.monthlyRent, 0))}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
