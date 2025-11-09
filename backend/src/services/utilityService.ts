/**
 * Utility Service
 * Business logic for utility management
 */

import { prisma } from '../models/database';
import { aiService } from './aiService';

export type UtilityType = 'ELECTRIC' | 'GAS' | 'WATER_SEWER' | 'GARBAGE';

export interface CreateUtilityData {
  type: UtilityType;
  provider?: string;
  accountNumber?: string;
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
  usage?: number;
  usageUnit?: string;
  cost: number;
  notes?: string;
  rawData?: string;
  fileName?: string;
}

export interface UpdateUtilityData {
  type?: UtilityType;
  provider?: string;
  accountNumber?: string;
  billingPeriodStart?: Date;
  billingPeriodEnd?: Date;
  usage?: number;
  usageUnit?: string;
  cost?: number;
  notes?: string;
  rawData?: string;
}

/**
 * Create a new utility record
 */
export async function createUtility(data: CreateUtilityData) {
  return await prisma.utility.create({
    data: {
      type: data.type,
      provider: data.provider,
      accountNumber: data.accountNumber,
      billingPeriodStart: data.billingPeriodStart,
      billingPeriodEnd: data.billingPeriodEnd,
      usage: data.usage,
      usageUnit: data.usageUnit,
      cost: data.cost,
      notes: data.notes,
      rawData: data.rawData,
      fileName: data.fileName,
    },
  });
}

/**
 * Get all utilities with optional filtering
 */
export async function getUtilities(filters?: {
  type?: UtilityType;
  startDate?: Date;
  endDate?: Date;
}) {
  const where: any = {};

  if (filters?.type) {
    where.type = filters.type;
  }

  if (filters?.startDate || filters?.endDate) {
    where.billingPeriodStart = {};
    if (filters.startDate) {
      where.billingPeriodStart.gte = filters.startDate;
    }
    if (filters.endDate) {
      where.billingPeriodStart.lte = filters.endDate;
    }
  }

  return await prisma.utility.findMany({
    where,
    orderBy: {
      billingPeriodStart: 'desc',
    },
  });
}

/**
 * Get a single utility by ID
 */
export async function getUtilityById(id: string) {
  return await prisma.utility.findUnique({
    where: { id },
  });
}

/**
 * Update a utility record
 */
export async function updateUtility(id: string, data: UpdateUtilityData) {
  return await prisma.utility.update({
    where: { id },
    data,
  });
}

/**
 * Delete a utility record
 */
export async function deleteUtility(id: string) {
  return await prisma.utility.delete({
    where: { id },
  });
}

/**
 * Get AI analysis for utilities of a specific type
 */
export async function analyzeUtilities(
  type: UtilityType,
  aiProvider?: 'lmstudio' | 'ollama' | 'openai'
) {
  // Get all utilities of this type
  const utilities = await prisma.utility.findMany({
    where: { type },
    orderBy: {
      billingPeriodStart: 'asc',
    },
  });

  if (utilities.length === 0) {
    throw new Error(`No ${type} utility data found`);
  }

  // Prepare data for AI analysis
  const data = utilities.map((u: any) => ({
    date: u.billingPeriodStart.toISOString().split('T')[0],
    usage: u.usage ? Number(u.usage) : undefined,
    usageUnit: u.usageUnit || undefined,
    cost: Number(u.cost),
  }));

  // Get AI analysis
  const analysis = await aiService.analyzeUtility({
    utilityType: type,
    data,
    provider: aiProvider,
  });

  // Store analysis in the most recent utility record
  if (utilities.length > 0) {
    const latestUtility = utilities[utilities.length - 1];
    await prisma.utility.update({
      where: { id: latestUtility.id },
      data: {
        aiAnalysis: JSON.stringify(analysis),
      },
    });
  }

  return analysis;
}

/**
 * Delete utilities by billing period to prevent duplicates
 * Returns the count of deleted records
 */
export async function deleteUtilitiesByPeriod(
  type: UtilityType,
  billingPeriodStart: Date,
  billingPeriodEnd: Date,
  provider?: string
) {
  const where: any = {
    type,
    billingPeriodStart,
    billingPeriodEnd,
  };

  // Include provider in match if specified
  if (provider) {
    where.provider = provider;
  }

  const result = await prisma.utility.deleteMany({
    where,
  });

  return result.count;
}

/**
 * Get utility statistics
 */
export async function getUtilityStats(type?: UtilityType) {
  const where = type ? { type } : {};

  const utilities = await prisma.utility.findMany({
    where,
    orderBy: {
      billingPeriodStart: 'asc',
    },
  });

  if (utilities.length === 0) {
    return null;
  }

  const totalCost = utilities.reduce((sum: number, u: any) => sum + Number(u.cost), 0);
  const avgCost = totalCost / utilities.length;
  
  const costsArray = utilities.map((u: any) => Number(u.cost));
  const minCost = Math.min(...costsArray);
  const maxCost = Math.max(...costsArray);

  // Calculate trend (simple linear regression)
  const n = utilities.length;
  const sumX = (n * (n - 1)) / 2; // 0 + 1 + 2 + ... + (n-1)
  const sumY = totalCost;
  const sumXY = utilities.reduce((sum: number, u: any, idx: number) => sum + idx * Number(u.cost), 0);
  const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  
  const trend = slope > 1 ? 'increasing' : slope < -1 ? 'decreasing' : 'stable';

  return {
    totalRecords: utilities.length,
    totalCost,
    avgCost,
    minCost,
    maxCost,
    trend,
    firstBillingDate: utilities[0].billingPeriodStart,
    lastBillingDate: utilities[utilities.length - 1].billingPeriodStart,
  };
}

/**
 * Get all utility stats in a single optimized query
 */
export async function getAllUtilityStats() {
  // Fetch all utilities once
  const allUtilities = await prisma.utility.findMany({
    orderBy: {
      billingPeriodStart: 'asc',
    },
  });

  if (allUtilities.length === 0) {
    return {
      overall: null,
      electric: null,
      gas: null,
      waterSewer: null,
      garbage: null,
    };
  }

  // Helper function to calculate stats for a subset
  const calculateStats = (utilities: any[]) => {
    if (utilities.length === 0) return null;

    const totalCost = utilities.reduce((sum: number, u: any) => sum + Number(u.cost), 0);
    const avgCost = totalCost / utilities.length;
    
    const costsArray = utilities.map((u: any) => Number(u.cost));
    const minCost = Math.min(...costsArray);
    const maxCost = Math.max(...costsArray);

    // Calculate trend
    const n = utilities.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = totalCost;
    const sumXY = utilities.reduce((sum: number, u: any, idx: number) => sum + idx * Number(u.cost), 0);
    const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    
    const trend = slope > 1 ? 'increasing' : slope < -1 ? 'decreasing' : 'stable';

    return {
      totalRecords: utilities.length,
      totalCost,
      avgCost,
      minCost,
      maxCost,
      trend,
      firstBillingDate: utilities[0].billingPeriodStart,
      lastBillingDate: utilities[utilities.length - 1].billingPeriodStart,
    };
  };

  // Group by type
  const electric = allUtilities.filter(u => u.type === 'ELECTRIC');
  const gas = allUtilities.filter(u => u.type === 'GAS');
  const waterSewer = allUtilities.filter(u => u.type === 'WATER_SEWER');
  const garbage = allUtilities.filter(u => u.type === 'GARBAGE');

  return {
    overall: calculateStats(allUtilities),
    electric: calculateStats(electric),
    gas: calculateStats(gas),
    waterSewer: calculateStats(waterSewer),
    garbage: calculateStats(garbage),
  };
}
