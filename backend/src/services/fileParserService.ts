/**
 * File Parser Service
 * Handles parsing of CSV and PDF utility bills
 */

import { parse } from 'csv-parse/sync';
import { UtilityType } from './utilityService';

export interface ParsedUtilityData {
  type: UtilityType;
  provider?: string;
  accountNumber?: string;
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
  usage?: number;
  usageUnit?: string;
  cost: number;
  notes?: string;
  rawData: string;
}

/**
 * Parse CSV utility data
 * Expected CSV format:
 * type,provider,accountNumber,billingPeriodStart,billingPeriodEnd,usage,usageUnit,cost,notes
 * or legacy format:
 * Date,Type,Provider,Account,Usage,Unit,Cost,Notes
 */
export async function parseCSV(buffer: Buffer): Promise<ParsedUtilityData[]> {
  try {
    const records = parse(buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      cast: false,
    });

    const utilities: ParsedUtilityData[] = [];

    for (const record of records) {
      // Normalize column names (case-insensitive)
      const normalizedRecord: Record<string, any> = {};
      for (const [key, value] of Object.entries(record as Record<string, any>)) {
        normalizedRecord[key.toLowerCase()] = value;
      }

      // Extract required fields
      const typeStr = normalizedRecord.type || normalizedRecord.utility_type || normalizedRecord.utilitytype;
      const costStr = normalizedRecord.cost || normalizedRecord.amount || normalizedRecord.total;

      // Handle different date formats
      const startDateStr = normalizedRecord.billingperiodstart || normalizedRecord.billing_period_start || 
                          normalizedRecord.start_date || normalizedRecord.startdate || 
                          normalizedRecord.date || normalizedRecord.billing_date || normalizedRecord.billingdate;
      
      const endDateStr = normalizedRecord.billingperiodend || normalizedRecord.billing_period_end || 
                        normalizedRecord.end_date || normalizedRecord.enddate;

      if (!typeStr || !costStr) {
        console.warn('Skipping row with missing required fields (type or cost):', normalizedRecord);
        continue;
      }

      // Parse type
      const type = parseUtilityType(typeStr);
      if (!type) {
        console.warn('Invalid utility type:', typeStr);
        continue;
      }

      // Parse cost (remove currency symbols and commas)
      const cost = parseFloat(costStr.toString().replace(/[^0-9.-]/g, ''));
      if (isNaN(cost)) {
        console.warn('Invalid cost:', costStr);
        continue;
      }

      // Parse dates
      let startDate: Date;
      let endDate: Date;

      if (startDateStr && endDateStr) {
        // Both dates provided
        startDate = new Date(startDateStr);
        endDate = new Date(endDateStr);
        
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
          console.warn('Invalid dates:', startDateStr, endDateStr);
          continue;
        }
      } else if (startDateStr) {
        // Only start date provided
        startDate = new Date(startDateStr);
        if (isNaN(startDate.getTime())) {
          console.warn('Invalid start date:', startDateStr);
          continue;
        }
        endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 1);
      } else if (endDateStr) {
        // Only end date provided
        endDate = new Date(endDateStr);
        if (isNaN(endDate.getTime())) {
          console.warn('Invalid end date:', endDateStr);
          continue;
        }
        startDate = new Date(endDate);
        startDate.setMonth(startDate.getMonth() - 1);
      } else {
        // No dates provided, skip
        console.warn('Skipping row with no date information:', normalizedRecord);
        continue;
      }

      // Parse usage (optional) - handle commas in numbers
      const usageStr = normalizedRecord.usage || normalizedRecord.consumption;
      const usage = usageStr ? parseFloat(usageStr.toString().replace(/[^0-9.-]/g, '')) : undefined;

      // Get unit (optional)
      const usageUnit = normalizedRecord.unit || normalizedRecord.usage_unit || normalizedRecord.usageunit || 
                       normalizedRecord.usageunit;

      // Get account number
      const accountNumber = normalizedRecord.accountnumber || normalizedRecord.account_number || 
                          normalizedRecord.account || undefined;

      utilities.push({
        type,
        provider: normalizedRecord.provider || normalizedRecord.company || undefined,
        accountNumber: accountNumber,
        billingPeriodStart: startDate,
        billingPeriodEnd: endDate,
        usage: !isNaN(usage!) ? usage : undefined,
        usageUnit: usageUnit || undefined,
        cost,
        notes: normalizedRecord.notes || undefined,
        rawData: JSON.stringify(record),
      });
    }

    return utilities;
  } catch (error) {
    console.error('Error parsing CSV:', error);
    throw new Error('Failed to parse CSV file');
  }
}

/**
 * Parse PDF utility bill
 * Currently disabled due to Node 18 compatibility issues
 * Use CSV format instead or upgrade to Node 20+
 */
export async function parsePDF(buffer: Buffer, utilityType: UtilityType): Promise<ParsedUtilityData> {
  // PDF parsing is temporarily disabled due to compatibility issues with pdf-parse in Node 18
  // Users should use CSV format instead
  throw new Error('PDF parsing is currently disabled. Please convert your bill to CSV format or use the manual entry option. We are working on a solution.');
}

/**
 * Parse utility type from string
 */
function parseUtilityType(str: string): UtilityType | null {
  const normalized = str.toLowerCase().trim();

  if (normalized.includes('electric') || normalized.includes('power')) {
    return 'ELECTRIC';
  }
  if (normalized.includes('gas')) {
    return 'GAS';
  }
  if (normalized.includes('water') || normalized.includes('sewer')) {
    return 'WATER_SEWER';
  }
  if (normalized.includes('garbage') || normalized.includes('trash') || normalized.includes('waste')) {
    return 'GARBAGE';
  }

  return null;
}
