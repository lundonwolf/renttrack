import React, { useState, useEffect } from 'react';
import {
  CogIcon,
  CloudArrowDownIcon,
  CloudArrowUpIcon,
  PaintBrushIcon,
  CurrencyDollarIcon,
  ServerIcon,
} from '@heroicons/react/24/outline';
import api from '../services/api';
import { useTheme } from '../contexts/ThemeContext';

interface Settings {
  llm: {
    provider: 'lmstudio' | 'ollama' | 'openai';
    lmstudio: {
      endpoint: string;
      model: string;
    };
    ollama: {
      endpoint: string;
      model: string;
    };
    openai: {
      apiKey: string;
      model: string;
    };
  };
  theme: {
    mode: 'light' | 'dark';
    primaryColor: string;
  };
  currency: {
    code: string;
    symbol: string;
    position: 'before' | 'after';
    decimals: number;
  };
  backup: {
    autoBackup: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
    retention: number;
  };
  general: {
    appName: string;
    timezone: string;
  };
}

interface Backup {
  id: string;
  type: 'DATABASE' | 'SETTINGS';
  fileName: string;
  size: number;
  status: string;
  createdAt: string;
  completedAt?: string;
}

const SettingsPage: React.FC = () => {
  const { setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'llm' | 'theme' | 'currency' | 'backup' | 'general'>('llm');
  const [settings, setSettings] = useState<Settings | null>(null);
  const [backups, setBackups] = useState<Backup[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadSettings();
    loadBackups();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await api.getAllSettings();
      setSettings(data);
    } catch (error) {
      showMessage('error', 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const loadBackups = async () => {
    try {
      const data = await api.getBackups();
      setBackups(data);
    } catch (error) {
      console.error('Failed to load backups:', error);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSave = async (category: string, data: any) => {
    setSaving(true);
    try {
      await api.updateSettings(category, data);
      await loadSettings();
      
      // Apply theme changes immediately
      if (category === 'theme') {
        setTheme(data.mode, data.primaryColor);
      }
      
      showMessage('success', 'Settings saved successfully');
    } catch (error) {
      showMessage('error', 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateBackup = async (type: 'database' | 'settings') => {
    try {
      await api.createBackup(type);
      await loadBackups();
      showMessage('success', `${type === 'database' ? 'Database' : 'Settings'} backup created successfully`);
    } catch (error) {
      showMessage('error', 'Failed to create backup');
    }
  };

  const handleDownloadBackup = async (id: string) => {
    try {
      const blob = await api.downloadBackup(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `backup_${id}.sql`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      showMessage('error', 'Failed to download backup');
    }
  };

  const handleRestoreBackup = async (id: string) => {
    if (!confirm('Are you sure you want to restore this backup? This will overwrite current settings.')) {
      return;
    }
    try {
      await api.restoreBackup(id);
      await loadSettings();
      showMessage('success', 'Settings restored successfully');
    } catch (error) {
      showMessage('error', 'Failed to restore backup');
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!settings) {
    return <div>Error loading settings</div>;
  }

  const tabs = [
    { id: 'llm' as const, name: 'LLM Providers', icon: ServerIcon },
    { id: 'theme' as const, name: 'Theme', icon: PaintBrushIcon },
    { id: 'currency' as const, name: 'Currency', icon: CurrencyDollarIcon },
    { id: 'backup' as const, name: 'Backup', icon: CloudArrowDownIcon },
    { id: 'general' as const, name: 'General', icon: CogIcon },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-2 text-sm text-gray-600">
          Manage your application settings and preferences
        </p>
      </div>

      {message && (
        <div
          className={`mb-4 p-4 rounded-md ${
            message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="bg-white shadow rounded-lg">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm`}
                >
                  <Icon
                    className={`${
                      activeTab === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                    } -ml-0.5 mr-2 h-5 w-5`}
                  />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'llm' && (
            <LLMSettings settings={settings.llm} onSave={(data) => handleSave('llm', data)} saving={saving} />
          )}
          {activeTab === 'theme' && (
            <ThemeSettings settings={settings.theme} onSave={(data) => handleSave('theme', data)} saving={saving} />
          )}
          {activeTab === 'currency' && (
            <CurrencySettings
              settings={settings.currency}
              onSave={(data) => handleSave('currency', data)}
              saving={saving}
            />
          )}
          {activeTab === 'backup' && (
            <BackupSettings
              settings={settings.backup}
              backups={backups}
              onSave={(data) => handleSave('backup', data)}
              onCreateBackup={handleCreateBackup}
              onDownload={handleDownloadBackup}
              onRestore={handleRestoreBackup}
              saving={saving}
              formatBytes={formatBytes}
            />
          )}
          {activeTab === 'general' && (
            <GeneralSettings
              settings={settings.general}
              onSave={(data) => handleSave('general', data)}
              saving={saving}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// LLM Settings Component
const LLMSettings: React.FC<{
  settings: Settings['llm'];
  onSave: (data: any) => void;
  saving: boolean;
}> = ({ settings, onSave, saving }) => {
  const [formData, setFormData] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">LLM Provider Settings</h3>
        <p className="mt-1 text-sm text-gray-500">
          Configure your AI providers for utility analysis and insights.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Default Provider</label>
        <select
          value={formData.provider}
          onChange={(e) => setFormData({ ...formData, provider: e.target.value as any })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          <option value="lmstudio">LM Studio</option>
          <option value="ollama">Ollama</option>
          <option value="openai">OpenAI</option>
        </select>
      </div>

      {/* LM Studio */}
      <div className="border-t pt-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">LM Studio</h4>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Endpoint URL</label>
            <input
              type="text"
              value={formData.lmstudio.endpoint}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  lmstudio: { ...formData.lmstudio, endpoint: e.target.value },
                })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="http://localhost:1234"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Model Name</label>
            <input
              type="text"
              value={formData.lmstudio.model}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  lmstudio: { ...formData.lmstudio, model: e.target.value },
                })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="local-model"
            />
          </div>
        </div>
      </div>

      {/* Ollama */}
      <div className="border-t pt-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">Ollama</h4>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Endpoint URL</label>
            <input
              type="text"
              value={formData.ollama.endpoint}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  ollama: { ...formData.ollama, endpoint: e.target.value },
                })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="http://localhost:11434"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Model Name</label>
            <input
              type="text"
              value={formData.ollama.model}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  ollama: { ...formData.ollama, model: e.target.value },
                })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="llama2"
            />
          </div>
        </div>
      </div>

      {/* OpenAI */}
      <div className="border-t pt-6">
        <h4 className="text-md font-medium text-gray-900 mb-4">OpenAI</h4>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">API Key</label>
            <input
              type="password"
              value={formData.openai.apiKey}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  openai: { ...formData.openai, apiKey: e.target.value },
                })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="sk-..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Model Name</label>
            <input
              type="text"
              value={formData.openai.model}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  openai: { ...formData.openai, model: e.target.value },
                })
              }
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="gpt-3.5-turbo"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
};

// Theme Settings Component
const ThemeSettings: React.FC<{
  settings: Settings['theme'];
  onSave: (data: any) => void;
  saving: boolean;
}> = ({ settings, onSave, saving }) => {
  const [formData, setFormData] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const colors = ['blue', 'indigo', 'purple', 'pink', 'red', 'orange', 'yellow', 'green', 'teal', 'cyan'];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Theme Settings</h3>
        <p className="mt-1 text-sm text-gray-500">Customize the appearance of your application.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Theme Mode</label>
        <div className="mt-2 space-x-4">
          <label className="inline-flex items-center">
            <input
              type="radio"
              value="light"
              checked={formData.mode === 'light'}
              onChange={(e) => setFormData({ ...formData, mode: e.target.value as 'light' | 'dark' })}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2">Light</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              value="dark"
              checked={formData.mode === 'dark'}
              onChange={(e) => setFormData({ ...formData, mode: e.target.value as 'light' | 'dark' })}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2">Dark</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
        <div className="grid grid-cols-5 gap-2">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setFormData({ ...formData, primaryColor: color })}
              className={`h-12 rounded-md bg-${color}-600 ${
                formData.primaryColor === color ? 'ring-2 ring-offset-2 ring-gray-900' : ''
              }`}
            >
              <span className="sr-only">{color}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
};

// Currency Settings Component
const CurrencySettings: React.FC<{
  settings: Settings['currency'];
  onSave: (data: any) => void;
  saving: boolean;
}> = ({ settings, onSave, saving }) => {
  const [formData, setFormData] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Currency Settings</h3>
        <p className="mt-1 text-sm text-gray-500">Configure how currency is displayed throughout the application.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Currency</label>
        <select
          value={formData.code}
          onChange={(e) => {
            const currency = currencies.find((c) => c.code === e.target.value);
            if (currency) {
              setFormData({ ...formData, code: currency.code, symbol: currency.symbol });
            }
          }}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          {currencies.map((currency) => (
            <option key={currency.code} value={currency.code}>
              {currency.code} - {currency.name} ({currency.symbol})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Symbol Position</label>
        <div className="mt-2 space-x-4">
          <label className="inline-flex items-center">
            <input
              type="radio"
              value="before"
              checked={formData.position === 'before'}
              onChange={(e) => setFormData({ ...formData, position: e.target.value as 'before' | 'after' })}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2">Before ({formData.symbol}100.00)</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              value="after"
              checked={formData.position === 'after'}
              onChange={(e) => setFormData({ ...formData, position: e.target.value as 'before' | 'after' })}
              className="form-radio h-4 w-4 text-blue-600"
            />
            <span className="ml-2">After (100.00{formData.symbol})</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Decimal Places</label>
        <input
          type="number"
          min="0"
          max="4"
          value={formData.decimals}
          onChange={(e) => setFormData({ ...formData, decimals: parseInt(e.target.value) })}
          className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
};

// Backup Settings Component
const BackupSettings: React.FC<{
  settings: Settings['backup'];
  backups: Backup[];
  onSave: (data: any) => void;
  onCreateBackup: (type: 'database' | 'settings') => void;
  onDownload: (id: string) => void;
  onRestore: (id: string) => void;
  saving: boolean;
  formatBytes: (bytes: number) => string;
}> = ({ settings, backups, onSave, onCreateBackup, onDownload, onRestore, saving, formatBytes }) => {
  const [formData, setFormData] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Backup Settings</h3>
          <p className="mt-1 text-sm text-gray-500">Configure automatic backups and retention policies.</p>
        </div>

        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.autoBackup}
              onChange={(e) => setFormData({ ...formData, autoBackup: e.target.checked })}
              className="form-checkbox h-4 w-4 text-blue-600"
            />
            <span className="ml-2 text-sm font-medium text-gray-700">Enable Automatic Backups</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Backup Frequency</label>
          <select
            value={formData.frequency}
            onChange={(e) => setFormData({ ...formData, frequency: e.target.value as any })}
            disabled={!formData.autoBackup}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Retention Period (days)</label>
          <input
            type="number"
            min="1"
            max="365"
            value={formData.retention}
            onChange={(e) => setFormData({ ...formData, retention: parseInt(e.target.value) })}
            className="mt-1 block w-32 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
          <p className="mt-1 text-sm text-gray-500">Backups older than this will be automatically deleted</p>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Manual Backups */}
      <div className="border-t pt-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Manual Backups</h3>
        <div className="flex space-x-4">
          <button
            onClick={() => onCreateBackup('database')}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <CloudArrowDownIcon className="h-5 w-5 mr-2" />
            Backup Database
          </button>
          <button
            onClick={() => onCreateBackup('settings')}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <CloudArrowDownIcon className="h-5 w-5 mr-2" />
            Backup Settings
          </button>
        </div>
      </div>

      {/* Backup List */}
      <div className="border-t pt-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Backup History</h3>
        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 rounded-lg">
          <table className="min-w-full divide-y divide-gray-300">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  File Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {backups.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                    No backups found
                  </td>
                </tr>
              ) : (
                backups.map((backup) => (
                  <tr key={backup.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {backup.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{backup.fileName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatBytes(backup.size)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 text-xs font-semibold leading-5 rounded-full ${
                          backup.status === 'COMPLETED'
                            ? 'bg-green-100 text-green-800'
                            : backup.status === 'FAILED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {backup.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(backup.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button
                        onClick={() => onDownload(backup.id)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Download"
                      >
                        <CloudArrowDownIcon className="h-5 w-5 inline" />
                      </button>
                      {backup.type === 'SETTINGS' && backup.status === 'COMPLETED' && (
                        <button
                          onClick={() => onRestore(backup.id)}
                          className="text-green-600 hover:text-green-900"
                          title="Restore"
                        >
                          <CloudArrowUpIcon className="h-5 w-5 inline" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// General Settings Component
const GeneralSettings: React.FC<{
  settings: Settings['general'];
  onSave: (data: any) => void;
  saving: boolean;
}> = ({ settings, onSave, saving }) => {
  const [formData, setFormData] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const timezones = [
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'America/Anchorage',
    'Pacific/Honolulu',
    'Europe/London',
    'Europe/Paris',
    'Asia/Tokyo',
    'Australia/Sydney',
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">General Settings</h3>
        <p className="mt-1 text-sm text-gray-500">Configure general application preferences.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Application Name</label>
        <input
          type="text"
          value={formData.appName}
          onChange={(e) => setFormData({ ...formData, appName: e.target.value })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Timezone</label>
        <select
          value={formData.timezone}
          onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          {timezones.map((tz) => (
            <option key={tz} value={tz}>
              {tz}
            </option>
          ))}
        </select>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
};

export default SettingsPage;
