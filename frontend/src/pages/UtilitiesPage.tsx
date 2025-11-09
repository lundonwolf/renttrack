/**
 * Utilities Page
 * Manage utility bills with AI-powered insights
 */

import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

interface Utility {
  id: string;
  type: 'ELECTRIC' | 'GAS' | 'WATER_SEWER' | 'GARBAGE';
  provider?: string;
  accountNumber?: string;
  billingPeriodStart: string;
  billingPeriodEnd: string;
  usage?: string;
  usageUnit?: string;
  cost: string;
  notes?: string;
  fileName?: string;
  aiAnalysis?: string;
  createdAt: string;
}

interface Stats {
  totalRecords: number;
  totalCost: number;
  avgCost: number;
  minCost: number;
  maxCost: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  firstBillingDate: string;
  lastBillingDate: string;
}

interface AIAnalysis {
  provider: string;
  analysis: string;
  insights: string[];
  recommendations: string[];
}

const UTILITY_TYPES = [
  { value: 'ELECTRIC', label: 'Electric', icon: '⚡' },
  { value: 'GAS', label: 'Gas', icon: '🔥' },
  { value: 'WATER_SEWER', label: 'Water/Sewer', icon: '💧' },
  { value: 'GARBAGE', label: 'Garbage', icon: '🗑️' },
];

const AI_PROVIDERS = [
  { value: 'lmstudio', label: 'LM Studio (Local)' },
  { value: 'ollama', label: 'Ollama (Local)' },
  { value: 'openai', label: 'OpenAI (Cloud)' },
];

export default function UtilitiesPage() {
  const [utilities, setUtilities] = useState<Utility[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [selectedType, setSelectedType] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [selectedProvider, setSelectedProvider] = useState('lmstudio');
  const [dragActive, setDragActive] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualForm, setManualForm] = useState({
    type: 'ELECTRIC' as 'ELECTRIC' | 'GAS' | 'WATER_SEWER' | 'GARBAGE',
    provider: '',
    accountNumber: '',
    billingPeriodStart: '',
    billingPeriodEnd: '',
    usage: '',
    usageUnit: '',
    cost: '',
    notes: '',
  });

  // Fetch utilities on mount and when filter changes
  useEffect(() => {
    fetchUtilities();
    fetchStats();
  }, [selectedType]);

  const fetchUtilities = async () => {
    try {
      setLoading(true);
      const params = selectedType ? { type: selectedType } : {};
      const response = await axios.get(`${API_URL}/utilities`, { params });
      setUtilities(response.data);
      setError('');
    } catch (err) {
      setError('Failed to load utilities');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const params = selectedType ? { type: selectedType } : {};
      const response = await axios.get(`${API_URL}/utilities/stats`, { params });
      setStats(response.data.message ? null : response.data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleFileUpload = async (file: File) => {
    try {
      setUploading(true);
      setError('');
      setSuccess('');

      const formData = new FormData();
      formData.append('file', file);
      
      // If PDF, need to specify type
      if (file.name.toLowerCase().endsWith('.pdf')) {
        if (!selectedType) {
          setError('Please select a utility type before uploading PDF');
          return;
        }
        formData.append('type', selectedType);
      }

      const response = await axios.post(`${API_URL}/utilities/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess(response.data.message);
      await fetchUtilities();
      await fetchStats();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to upload file');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedType) {
      setError('Please select a utility type to analyze');
      return;
    }

    try {
      setAnalyzing(true);
      setError('');
      setAiAnalysis(null);

      const response = await axios.post(`${API_URL}/utilities/analyze`, {
        type: selectedType,
        provider: selectedProvider,
      });

      setAiAnalysis(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to analyze utilities');
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this utility record?')) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/utilities/${id}`);
      setSuccess('Utility deleted successfully');
      await fetchUtilities();
      await fetchStats();
    } catch (err) {
      setError('Failed to delete utility');
      console.error(err);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setUploading(true);
      await axios.post(`${API_URL}/utilities`, {
        ...manualForm,
        usage: manualForm.usage ? parseFloat(manualForm.usage) : undefined,
        cost: parseFloat(manualForm.cost),
      });
      setSuccess('Utility record created successfully');
      setShowManualForm(false);
      setManualForm({
        type: 'ELECTRIC',
        provider: '',
        accountNumber: '',
        billingPeriodStart: '',
        billingPeriodEnd: '',
        usage: '',
        usageUnit: '',
        cost: '',
        notes: '',
      });
      await fetchUtilities();
      await fetchStats();
    } catch (err) {
      setError('Failed to create utility record');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (value: string | number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(value));
  };

  const getTypeIcon = (type: string) => {
    return UTILITY_TYPES.find(t => t.value === type)?.icon || '📊';
  };

  const getTypeLabel = (type: string) => {
    return UTILITY_TYPES.find(t => t.value === type)?.label || type;
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'increasing') return '📈';
    if (trend === 'decreasing') return '📉';
    return '➡️';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Utilities</h1>
        <p className="text-gray-600">Track your utility bills and get AI-powered insights</p>
      </div>

      {/* Error and Success Messages */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          {success}
        </div>
      )}

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500 mb-1">Total Cost</div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalCost)}</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500 mb-1">Average Bill</div>
            <div className="text-2xl font-bold text-gray-900">{formatCurrency(stats.avgCost)}</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500 mb-1">Records</div>
            <div className="text-2xl font-bold text-gray-900">{stats.totalRecords}</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-sm font-medium text-gray-500 mb-1">Trend</div>
            <div className="text-2xl font-bold text-gray-900">
              {getTrendIcon(stats.trend)} {stats.trend}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Upload & Filter */}
        <div className="lg:col-span-1 space-y-6">
          {/* Type Filter */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter by Type</h2>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedType('')}
                className={`w-full text-left px-4 py-2 rounded-lg transition ${
                  selectedType === ''
                    ? 'bg-blue-100 text-blue-900 font-medium'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                📊 All Utilities
              </button>
              {UTILITY_TYPES.map(type => (
                <button
                  key={type.value}
                  onClick={() => setSelectedType(type.value)}
                  className={`w-full text-left px-4 py-2 rounded-lg transition ${
                    selectedType === type.value
                      ? 'bg-blue-100 text-blue-900 font-medium'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {type.icon} {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* File Upload */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Bills</h2>
            
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition ${
                dragActive
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-gray-50 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="text-4xl mb-4">📁</div>
              <p className="text-sm text-gray-600 mb-4">
                Drag & drop CSV or PDF files here, or click to browse
              </p>
              <input
                type="file"
                id="file-upload"
                accept=".csv,.pdf"
                onChange={handleFileChange}
                className="hidden"
                disabled={uploading}
              />
              <label
                htmlFor="file-upload"
                className={`inline-block px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition ${
                  uploading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {uploading ? 'Uploading...' : 'Choose File'}
              </label>
              <p className="text-xs text-gray-500 mt-2">
                CSV or PDF • Max 10MB
              </p>
            </div>

            <div className="mt-4 text-sm text-gray-600">
              <p className="font-medium mb-2">For PDF files:</p>
              <p className="text-xs">Select utility type above before uploading</p>
            </div>
          </div>

          {/* Manual Add Form */}
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Add Utility Manually</h2>
              <button
                onClick={() => setShowManualForm(!showManualForm)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                {showManualForm ? '✕ Cancel' : '➕ Add New'}
              </button>
            </div>

            {showManualForm && (
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Utility Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={manualForm.type}
                      onChange={(e) => setManualForm({ ...manualForm, type: e.target.value as any })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="ELECTRIC">Electric</option>
                      <option value="GAS">Gas</option>
                      <option value="WATER_SEWER">Water/Sewer</option>
                      <option value="GARBAGE">Garbage</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Provider
                    </label>
                    <input
                      type="text"
                      value={manualForm.provider}
                      onChange={(e) => setManualForm({ ...manualForm, provider: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., PG&E, City Water"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Number
                    </label>
                    <input
                      type="text"
                      value={manualForm.accountNumber}
                      onChange={(e) => setManualForm({ ...manualForm, accountNumber: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cost <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={manualForm.cost}
                      onChange={(e) => setManualForm({ ...manualForm, cost: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Billing Period Start <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={manualForm.billingPeriodStart}
                      onChange={(e) => setManualForm({ ...manualForm, billingPeriodStart: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Billing Period End <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={manualForm.billingPeriodEnd}
                      onChange={(e) => setManualForm({ ...manualForm, billingPeriodEnd: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Usage
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={manualForm.usage}
                      onChange={(e) => setManualForm({ ...manualForm, usage: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Optional"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Usage Unit
                    </label>
                    <input
                      type="text"
                      value={manualForm.usageUnit}
                      onChange={(e) => setManualForm({ ...manualForm, usageUnit: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., kWh, therms, gallons"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    value={manualForm.notes}
                    onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Optional notes about this utility bill"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploading ? 'Creating...' : 'Create Utility Record'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowManualForm(false)}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* AI Analysis */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">🤖 AI Analysis</h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                AI Provider
              </label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {AI_PROVIDERS.map(provider => (
                  <option key={provider.value} value={provider.value}>
                    {provider.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!selectedType || analyzing || utilities.length === 0}
              className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {analyzing ? 'Analyzing...' : 'Analyze Utilities'}
            </button>

            {!selectedType && (
              <p className="text-xs text-gray-500 mt-2">
                Select a utility type to analyze
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Data Table & AI Insights */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Insights Panel */}
          {aiAnalysis && (
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-6 rounded-lg shadow-lg border border-purple-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  🤖 AI Insights
                </h2>
                <span className="text-xs font-medium text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
                  {aiAnalysis.provider}
                </span>
              </div>

              <div className="space-y-4">
                {/* Analysis */}
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Analysis</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {aiAnalysis.analysis}
                  </p>
                </div>

                {/* Insights */}
                {aiAnalysis.insights && aiAnalysis.insights.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Key Insights</h3>
                    <ul className="space-y-2">
                      {aiAnalysis.insights.map((insight, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="text-blue-500 mr-2">💡</span>
                          <span className="text-sm text-gray-600">{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recommendations */}
                {aiAnalysis.recommendations && aiAnalysis.recommendations.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Recommendations</h3>
                    <ul className="space-y-2">
                      {aiAnalysis.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="text-green-500 mr-2">✅</span>
                          <span className="text-sm text-gray-600">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Utilities Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                {selectedType ? `${getTypeLabel(selectedType)} Bills` : 'All Utility Bills'}
              </h2>
            </div>

            {loading ? (
              <div className="p-8 text-center text-gray-500">Loading...</div>
            ) : utilities.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <div className="text-4xl mb-4">📊</div>
                <p className="text-lg font-medium mb-2">No utility bills yet</p>
                <p className="text-sm">Upload a CSV or PDF file to get started</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Provider
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Billing Period
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Usage
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cost
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {utilities.map(utility => (
                      <tr key={utility.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-xl mr-2">{getTypeIcon(utility.type)}</span>
                            <span className="text-sm font-medium text-gray-900">
                              {getTypeLabel(utility.type)}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{utility.provider || '-'}</div>
                          {utility.accountNumber && (
                            <div className="text-xs text-gray-500">#{utility.accountNumber}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDate(utility.billingPeriodStart)}
                          </div>
                          <div className="text-xs text-gray-500">
                            to {formatDate(utility.billingPeriodEnd)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {utility.usage
                              ? `${Number(utility.usage).toLocaleString()} ${utility.usageUnit || ''}`
                              : '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {formatCurrency(utility.cost)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleDelete(utility.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
