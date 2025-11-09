/**
 * Dashboard Page
 * Main overview with statistics and charts
 */

import { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import type { SummaryStatistics, OutstandingBalance, Renter, AllUtilityStats } from '../types';
import { 
  CurrencyDollarIcon, 
  UserGroupIcon, 
  CheckCircleIcon, 
  ExclamationCircleIcon,
  BoltIcon,
  FireIcon,
  BeakerIcon,
  TrashIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  MinusIcon,
} from '@heroicons/react/24/outline';

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<SummaryStatistics | null>(null);
  const [outstanding, setOutstanding] = useState<OutstandingBalance[]>([]);
  const [renters, setRenters] = useState<Renter[]>([]);
  const [utilityStats, setUtilityStats] = useState<AllUtilityStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Quick payment form state
  const [quickPayment, setQuickPayment] = useState({
    renterId: '',
    amount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsData, outstandingData, rentersData, utilityData] = await Promise.all([
        apiClient.getSummaryStatistics(),
        apiClient.getOutstandingBalances(),
        apiClient.getRenters(),
        apiClient.getAllUtilityStats().catch(() => null), // Don't fail if no utility data
      ]);
      setStats(statsData);
      setOutstanding(outstandingData);
      setRenters(rentersData);
      setUtilityStats(utilityData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      const paymentData = {
        renterId: quickPayment.renterId,
        amount: parseFloat(quickPayment.amount),
        paymentDate: quickPayment.paymentDate,
        description: quickPayment.description || 'Quick payment from dashboard',
      };

      await apiClient.createPayment(paymentData);
      
      setMessage({ type: 'success', text: 'Payment recorded successfully!' });
      setQuickPayment({
        renterId: '',
        amount: '',
        paymentDate: new Date().toISOString().split('T')[0],
        description: '',
      });
      
      // Reload dashboard data
      loadData();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to record payment' });
      console.error('Payment error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>

      {/* Quick Payment Widget */}
      <div className="card bg-blue-50 border-blue-200">
        <h2 className="text-xl font-bold mb-4 text-blue-900">Quick Payment</h2>
        <form onSubmit={handleQuickPayment} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Renter *
              </label>
              <select
                value={quickPayment.renterId}
                onChange={(e) => setQuickPayment({ ...quickPayment, renterId: e.target.value })}
                className="input"
                required
              >
                <option value="">Select renter...</option>
                {renters.map((renter) => (
                  <option key={renter.id} value={renter.id}>
                    {renter.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount *
              </label>
              <input
                type="number"
                step="0.01"
                value={quickPayment.amount}
                onChange={(e) => setQuickPayment({ ...quickPayment, amount: e.target.value })}
                className="input"
                placeholder="0.00"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Date *
              </label>
              <input
                type="date"
                value={quickPayment.paymentDate}
                onChange={(e) => setQuickPayment({ ...quickPayment, paymentDate: e.target.value })}
                className="input"
                required
              />
            </div>
            
            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full"
              >
                {submitting ? 'Processing...' : 'Record Payment'}
              </button>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description (Optional)
            </label>
            <input
              type="text"
              value={quickPayment.description}
              onChange={(e) => setQuickPayment({ ...quickPayment, description: e.target.value })}
              className="input"
              placeholder="e.g., November rent payment"
            />
          </div>
          
          {message && (
            <div
              className={`p-3 rounded-md ${
                message.type === 'success'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {message.text}
            </div>
          )}
        </form>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <CurrencyDollarIcon className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Current Month Collected</p>
              <p className="text-2xl font-bold">${stats?.currentMonthCollected.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <ExclamationCircleIcon className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Outstanding Balance</p>
              <p className="text-2xl font-bold">${stats?.currentMonthOutstanding.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <UserGroupIcon className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Renters</p>
              <p className="text-2xl font-bold">{stats?.activeRenters}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <CheckCircleIcon className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Payments</p>
              <p className="text-2xl font-bold">{stats?.totalPayments}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Outstanding Balances */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">Current Month Status</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Renter</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Monthly Rent</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Outstanding</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {outstanding.map((item) => (
                <tr key={item.renterId}>
                  <td className="px-6 py-4 whitespace-nowrap">{item.renterName}</td>
                  <td className="px-6 py-4 whitespace-nowrap">${item.monthlyRent.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">${item.paid.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">${item.outstanding.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        item.status === 'PAID'
                          ? 'bg-green-100 text-green-800'
                          : item.status === 'PARTIAL'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Utility Insights */}
      {utilityStats && utilityStats.overall && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Utility Insights</h2>
          
          {/* Overall Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="card bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-700 dark:text-blue-200 font-medium">Total Utilities</p>
                  <p className="text-3xl font-bold text-blue-900 dark:text-white">
                    ${utilityStats.overall.totalCost.toFixed(2)}
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                    {utilityStats.overall.totalRecords} bills
                  </p>
                </div>
                <CurrencyDollarIcon className="h-12 w-12 text-blue-400" />
              </div>
            </div>

            <div className="card bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 dark:text-green-200 font-medium">Average Cost</p>
                  <p className="text-3xl font-bold text-green-900 dark:text-white">
                    ${utilityStats.overall.avgCost.toFixed(2)}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                    per billing period
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-200 dark:bg-green-700 flex items-center justify-center">
                  <span className="text-2xl">📊</span>
                </div>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900 dark:to-purple-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-700 dark:text-purple-200 font-medium">Cost Range</p>
                  <p className="text-2xl font-bold text-purple-900 dark:text-white">
                    ${utilityStats.overall.minCost.toFixed(0)} - ${utilityStats.overall.maxCost.toFixed(0)}
                  </p>
                  <p className="text-xs text-purple-600 dark:text-purple-300 mt-1">
                    min to max
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-purple-200 dark:bg-purple-700 flex items-center justify-center">
                  <span className="text-2xl">📈</span>
                </div>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900 dark:to-amber-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-700 dark:text-amber-200 font-medium">Trend</p>
                  <div className="flex items-center gap-2 mt-1">
                    {utilityStats.overall.trend === 'increasing' && (
                      <>
                        <ArrowTrendingUpIcon className="h-8 w-8 text-red-500" />
                        <span className="text-xl font-bold text-amber-900 dark:text-white">Rising</span>
                      </>
                    )}
                    {utilityStats.overall.trend === 'decreasing' && (
                      <>
                        <ArrowTrendingDownIcon className="h-8 w-8 text-green-500" />
                        <span className="text-xl font-bold text-amber-900 dark:text-white">Falling</span>
                      </>
                    )}
                    {utilityStats.overall.trend === 'stable' && (
                      <>
                        <MinusIcon className="h-8 w-8 text-blue-500" />
                        <span className="text-xl font-bold text-amber-900 dark:text-white">Stable</span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-amber-600 dark:text-amber-300 mt-1">
                    over time
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Breakdown by Type */}
          <div className="card">
            <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Breakdown by Utility Type</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Electric */}
              {utilityStats.electric && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-700">
                  <div className="flex items-center gap-2 mb-2">
                    <BoltIcon className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                    <h4 className="font-semibold text-yellow-900 dark:text-yellow-100">Electric</h4>
                  </div>
                  <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">
                    ${utilityStats.electric.totalCost.toFixed(2)}
                  </p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    Avg: ${utilityStats.electric.avgCost.toFixed(2)}
                  </p>
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                    {utilityStats.electric.totalRecords} bills • {utilityStats.electric.trend}
                  </p>
                </div>
              )}

              {/* Gas */}
              {utilityStats.gas && (
                <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-700">
                  <div className="flex items-center gap-2 mb-2">
                    <FireIcon className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                    <h4 className="font-semibold text-orange-900 dark:text-orange-100">Gas</h4>
                  </div>
                  <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                    ${utilityStats.gas.totalCost.toFixed(2)}
                  </p>
                  <p className="text-sm text-orange-700 dark:text-orange-300">
                    Avg: ${utilityStats.gas.avgCost.toFixed(2)}
                  </p>
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                    {utilityStats.gas.totalRecords} bills • {utilityStats.gas.trend}
                  </p>
                </div>
              )}

              {/* Water/Sewer */}
              {utilityStats.waterSewer && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                  <div className="flex items-center gap-2 mb-2">
                    <BeakerIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <h4 className="font-semibold text-blue-900 dark:text-blue-100">Water/Sewer</h4>
                  </div>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                    ${utilityStats.waterSewer.totalCost.toFixed(2)}
                  </p>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Avg: ${utilityStats.waterSewer.avgCost.toFixed(2)}
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                    {utilityStats.waterSewer.totalRecords} bills • {utilityStats.waterSewer.trend}
                  </p>
                </div>
              )}

              {/* Garbage */}
              {utilityStats.garbage && (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
                  <div className="flex items-center gap-2 mb-2">
                    <TrashIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
                    <h4 className="font-semibold text-green-900 dark:text-green-100">Garbage</h4>
                  </div>
                  <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                    ${utilityStats.garbage.totalCost.toFixed(2)}
                  </p>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Avg: ${utilityStats.garbage.avgCost.toFixed(2)}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                    {utilityStats.garbage.totalRecords} bills • {utilityStats.garbage.trend}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
