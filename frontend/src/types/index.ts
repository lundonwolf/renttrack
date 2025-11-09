/**
 * TypeScript type definitions for the application
 */

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Renter {
  id: string;
  name: string;
  phone?: string;
  monthlyRent: number;
  notes?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  renterId: string;
  amount: number;
  date: string;
  month: number;
  year: number;
  status: PaymentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  renter?: Renter;
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
}

export interface SummaryStatistics {
  totalCollected: number;
  totalExpected: number;
  currentMonthCollected: number;
  currentMonthOutstanding: number;
  totalPayments: number;
  activeRenters: number;
  paymentsByStatus: Record<string, number>;
}

export interface MonthlySummary {
  month: number;
  year: number;
  totalCollected: number;
  expectedRevenue: number;
  outstandingBalance: number;
  paymentCount: number;
}

export interface OutstandingBalance {
  renterId: string;
  renterName: string;
  monthlyRent: number;
  paid: number;
  outstanding: number;
  status: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface CreateRenterData {
  name: string;
  phone?: string;
  monthlyRent: number;
  notes?: string;
}

export interface UpdateRenterData {
  name?: string;
  phone?: string;
  monthlyRent?: number;
  notes?: string;
  active?: boolean;
}

export interface CreatePaymentData {
  renterId: string;
  amount: number;
  date?: string;
  month?: number;
  year?: number;
  notes?: string;
}

export interface UpdatePaymentData {
  amount?: number;
  date?: string;
  month?: number;
  year?: number;
  status?: PaymentStatus;
  notes?: string;
}

// Utility Types
export enum UtilityType {
  ELECTRIC = 'ELECTRIC',
  GAS = 'GAS',
  WATER_SEWER = 'WATER_SEWER',
  GARBAGE = 'GARBAGE',
}

export interface UtilityStats {
  totalRecords: number;
  totalCost: number;
  avgCost: number;
  minCost: number;
  maxCost: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  firstBillingDate: string;
  lastBillingDate: string;
}

export interface AllUtilityStats {
  overall: UtilityStats | null;
  electric: UtilityStats | null;
  gas: UtilityStats | null;
  waterSewer: UtilityStats | null;
  garbage: UtilityStats | null;
}
