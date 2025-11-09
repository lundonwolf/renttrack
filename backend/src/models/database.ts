/**
 * Database configuration and Prisma client singleton
 * Ensures a single Prisma client instance is used throughout the application
 */

import { PrismaClient } from '@prisma/client';

/**
 * Global Prisma client instance
 * Using a singleton pattern to prevent multiple instances in development
 */
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Gracefully disconnect Prisma client on application shutdown
 */
export const disconnectDatabase = async (): Promise<void> => {
  await prisma.$disconnect();
};
