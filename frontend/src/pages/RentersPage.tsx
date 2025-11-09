/**
 * Renters Page - Full CRUD Implementation
 */

import { useState, useEffect } from 'react';
import api from '../services/api';
import type { Renter, CreateRenterData, UpdateRenterData } from '../types';

interface RenterFormData {
  name: string;
  phone: string;
  monthlyRent: string;
  notes: string;
}

const RentersPage: React.FC = () => {
  const [renters, setRenters] = useState<Renter[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRenter, setEditingRenter] = useState<Renter | null>(null);
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [formData, setFormData] = useState<RenterFormData>({
    name: '',
    phone: '',
    monthlyRent: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadRenters();
  }, [showActiveOnly]);

  const loadRenters = async () => {
    try {
      setLoading(true);
      const data = await api.getRenters(showActiveOnly);
      setRenters(data);
    } catch (err) {
      setError('Failed to load renters');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingRenter(null);
    setFormData({
      name: '',
      phone: '',
      monthlyRent: '',
      notes: '',
    });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (renter: Renter) => {
    setEditingRenter(renter);
    setFormData({
      name: renter.name,
      phone: renter.phone || '',
      monthlyRent: renter.monthlyRent.toString(),
      notes: renter.notes || '',
    });
    setError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRenter(null);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }

    const monthlyRent = parseFloat(formData.monthlyRent);
    if (isNaN(monthlyRent) || monthlyRent <= 0) {
      setError('Monthly rent must be a positive number');
      return;
    }

    try {
      if (editingRenter) {
        const updateData: UpdateRenterData = {
          name: formData.name.trim(),
          phone: formData.phone.trim() || undefined,
          monthlyRent,
          notes: formData.notes.trim() || undefined,
        };
        await api.updateRenter(editingRenter.id, updateData);
        setSuccessMessage('Renter updated successfully');
      } else {
        const createData: CreateRenterData = {
          name: formData.name.trim(),
          phone: formData.phone.trim() || undefined,
          monthlyRent,
          notes: formData.notes.trim() || undefined,
        };
        await api.createRenter(createData);
        setSuccessMessage('Renter added successfully');
      }
      closeModal();
      loadRenters();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save renter');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.deleteRenter(id);
      setSuccessMessage('Renter deleted successfully');
      loadRenters();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete renter');
    }
  };

  const toggleActive = async (renter: Renter) => {
    try {
      await api.updateRenter(renter.id, { active: !renter.active });
      setSuccessMessage(`Renter ${renter.active ? 'deactivated' : 'activated'} successfully`);
      loadRenters();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update renter status');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-600">Loading renters...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Renters</h1>
          <p className="text-gray-600 mt-1">Manage your renters and their monthly rent amounts</p>
        </div>
        <button onClick={openAddModal} className="btn-primary">
          + Add Renter
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded">
          {successMessage}
        </div>
      )}

      {/* Error Message */}
      {error && !showModal && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center space-x-2">
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={showActiveOnly}
            onChange={(e) => setShowActiveOnly(e.target.checked)}
            className="mr-2 w-4 h-4"
          />
          <span className="text-sm text-gray-700">Show active renters only</span>
        </label>
      </div>

      {/* Renters List */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {renters.length === 0 ? (
          <div className="col-span-full card text-center py-12">
            <p className="text-gray-600 text-lg">No renters found</p>
            <p className="text-gray-500 text-sm mt-2">
              {showActiveOnly ? 'Try unchecking the active filter' : 'Click "Add Renter" to get started'}
            </p>
          </div>
        ) : (
          renters.map((renter) => (
            <div
              key={renter.id}
              className={`card ${!renter.active ? 'opacity-60 bg-gray-50' : ''}`}
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{renter.name}</h3>
                  {renter.phone && (
                    <p className="text-sm text-gray-600">{renter.phone}</p>
                  )}
                </div>
                <span
                  className={`px-2 py-1 text-xs rounded ${
                    renter.active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {renter.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="mb-4">
                <p className="text-2xl font-bold text-indigo-600">
                  {formatCurrency(renter.monthlyRent)}
                  <span className="text-sm text-gray-500 font-normal">/month</span>
                </p>
              </div>

              {renter.notes && (
                <div className="mb-4 p-2 bg-gray-50 rounded">
                  <p className="text-xs text-gray-500 uppercase mb-1">Notes</p>
                  <p className="text-sm text-gray-700">{renter.notes}</p>
                </div>
              )}

              <div className="flex gap-2 pt-3 border-t">
                <button
                  onClick={() => openEditModal(renter)}
                  className="flex-1 px-3 py-2 text-sm bg-indigo-50 text-indigo-700 rounded hover:bg-indigo-100"
                >
                  Edit
                </button>
                <button
                  onClick={() => toggleActive(renter)}
                  className={`flex-1 px-3 py-2 text-sm rounded ${
                    renter.active
                      ? 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                      : 'bg-green-50 text-green-700 hover:bg-green-100'
                  }`}
                >
                  {renter.active ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => handleDelete(renter.id, renter.name)}
                  className="px-3 py-2 text-sm bg-red-50 text-red-700 rounded hover:bg-red-100"
                >
                  Delete
                </button>
              </div>

              <div className="mt-3 text-xs text-gray-400">
                Added {new Date(renter.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingRenter ? 'Edit Renter' : 'Add New Renter'}
            </h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monthly Rent *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monthlyRent}
                  onChange={(e) => setFormData({ ...formData, monthlyRent: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="1200.00"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={3}
                  placeholder="Additional information..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  {editingRenter ? 'Save Changes' : 'Add Renter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RentersPage;
