/**
 * API Client
 * Handles all HTTP requests to the backend API
 */

import axios, { AxiosError, AxiosInstance } from 'axios';
import type {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  Renter,
  CreateRenterData,
  UpdateRenterData,
  Payment,
  CreatePaymentData,
  UpdatePaymentData,
  SummaryStatistics,
  MonthlySummary,
  OutstandingBalance,
  AllUtilityStats,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}/api`,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token to requests
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle 401 responses
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await this.client.post<AuthResponse>('/auth/login', credentials);
    return data;
  }

  async register(userData: RegisterData): Promise<AuthResponse> {
    const { data } = await this.client.post<AuthResponse>('/auth/register', userData);
    return data;
  }

  async getCurrentUser() {
    const { data } = await this.client.get('/auth/me');
    return data;
  }

  // Renter endpoints
  async getRenters(activeOnly = false): Promise<Renter[]> {
    const { data } = await this.client.get<Renter[]>('/renters', {
      params: { active: activeOnly },
    });
    return data;
  }

  async getRenter(id: string): Promise<Renter> {
    const { data } = await this.client.get<Renter>(`/renters/${id}`);
    return data;
  }

  async createRenter(renterData: CreateRenterData): Promise<Renter> {
    const { data } = await this.client.post<Renter>('/renters', renterData);
    return data;
  }

  async updateRenter(id: string, renterData: UpdateRenterData): Promise<Renter> {
    const { data } = await this.client.put<Renter>(`/renters/${id}`, renterData);
    return data;
  }

  async deleteRenter(id: string): Promise<void> {
    await this.client.delete(`/renters/${id}`);
  }

  async getRenterStatus(id: string) {
    const { data } = await this.client.get(`/renters/${id}/status`);
    return data;
  }

  // Payment endpoints
  async getPayments(filters?: {
    renterId?: string;
    month?: number;
    year?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Payment[]> {
    const { data } = await this.client.get<Payment[]>('/payments', { params: filters });
    return data;
  }

  async getPayment(id: string): Promise<Payment> {
    const { data } = await this.client.get<Payment>(`/payments/${id}`);
    return data;
  }

  async createPayment(paymentData: CreatePaymentData): Promise<Payment> {
    const { data } = await this.client.post<Payment>('/payments', paymentData);
    return data;
  }

  async updatePayment(id: string, paymentData: UpdatePaymentData): Promise<Payment> {
    const { data } = await this.client.put<Payment>(`/payments/${id}`, paymentData);
    return data;
  }

  async deletePayment(id: string): Promise<void> {
    await this.client.delete(`/payments/${id}`);
  }

  // Report endpoints
  async getSummaryStatistics(filters?: {
    startDate?: string;
    endDate?: string;
    renterId?: string;
  }): Promise<SummaryStatistics> {
    const { data } = await this.client.get<SummaryStatistics>('/reports/summary', {
      params: filters,
    });
    return data;
  }

  async getMonthlyBreakdown(year?: number): Promise<MonthlySummary[]> {
    const { data} = await this.client.get<MonthlySummary[]>('/reports/monthly', {
      params: { year },
    });
    return data;
  }

  async getRenterPaymentHistory(renterId: string) {
    const { data } = await this.client.get(`/reports/renter/${renterId}`);
    return data;
  }

  async getOutstandingBalances(month?: number, year?: number): Promise<OutstandingBalance[]> {
    const { data } = await this.client.get<OutstandingBalance[]>('/reports/outstanding', {
      params: { month, year },
    });
    return data;
  }

  async exportCSV(filters?: {
    startDate?: string;
    endDate?: string;
    renterId?: string;
  }): Promise<Blob> {
    const { data } = await this.client.get('/reports/export', {
      params: filters,
      responseType: 'blob',
    });
    return data;
  }

  // Document endpoints
  getReceiptUrl(paymentId: string): string {
    return `${API_BASE_URL}/api/documents/receipt/${paymentId}`;
  }

  getInvoiceUrl(renterId: string, month?: number, year?: number): string {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    return `${API_BASE_URL}/api/documents/invoice/${renterId}?${params.toString()}`;
  }

  async downloadReceipt(paymentId: string): Promise<void> {
    const token = localStorage.getItem('token');
    window.open(`${this.getReceiptUrl(paymentId)}?token=${token}`, '_blank');
  }

  async downloadInvoice(renterId: string, month?: number, year?: number): Promise<void> {
    const token = localStorage.getItem('token');
    window.open(`${this.getInvoiceUrl(renterId, month, year)}&token=${token}`, '_blank');
  }

  // Settings endpoints
  async getAllSettings() {
    const { data } = await this.client.get('/settings');
    return data;
  }

  async getSettingsByCategory(category: string) {
    const { data } = await this.client.get(`/settings/${category}`);
    return data;
  }

  async updateSettings(category: string, settings: any) {
    const { data } = await this.client.put(`/settings/${category}`, settings);
    return data;
  }

  async getBackups() {
    const { data } = await this.client.get('/settings/backups');
    return data;
  }

  async createBackup(type: 'database' | 'settings') {
    const { data } = await this.client.post(`/settings/backups/${type}`);
    return data;
  }

  async downloadBackup(id: string): Promise<Blob> {
    const { data } = await this.client.get(`/settings/backups/${id}/download`, {
      responseType: 'blob',
    });
    return data;
  }

  async restoreBackup(id: string) {
    const { data } = await this.client.post(`/settings/backups/${id}/restore`);
    return data;
  }

  // Utility endpoints
  async getUtilityStats(type?: string) {
    const params = type ? { type } : {};
    const { data } = await this.client.get('/utilities/stats', { params });
    return data;
  }

  async getAllUtilityStats(): Promise<AllUtilityStats> {
    // Use optimized endpoint that fetches all stats in one query
    const { data } = await this.client.get('/utilities/stats/all');
    return data;
  }
}

export const apiClient = new ApiClient();
export default apiClient;

