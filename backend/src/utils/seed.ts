/**
 * Database Seed Script
 * Seeds the database with initial data for development/testing
 */

import { prisma } from '../models/database';
import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';

async function seed() {
  console.log('🌱 Seeding database...');

  try {
    // Create default admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const user = await prisma.user.upsert({
      where: { email: 'admin@renttracker.com' },
      update: {},
      create: {
        email: 'admin@renttracker.com',
        password: hashedPassword,
        name: 'Admin User',
      },
    });

    console.log('✓ Created user:', user.email);

    // Create sample renters
    const renter1 = await prisma.renter.upsert({
      where: { id: '00000000-0000-0000-0000-000000000001' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000001',
        name: 'John Doe',
        phone: '+1234567890',
        monthlyRent: new Prisma.Decimal(1200.00),
        notes: 'Room A - First floor',
        active: true,
      },
    });

    const renter2 = await prisma.renter.upsert({
      where: { id: '00000000-0000-0000-0000-000000000002' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000002',
        name: 'Jane Smith',
        phone: '+1234567891',
        monthlyRent: new Prisma.Decimal(1000.00),
        notes: 'Room B - Second floor',
        active: true,
      },
    });

    const renter3 = await prisma.renter.upsert({
      where: { id: '00000000-0000-0000-0000-000000000003' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000003',
        name: 'Bob Johnson',
        phone: '+1234567892',
        monthlyRent: new Prisma.Decimal(1100.00),
        notes: 'Room C - First floor',
        active: true,
      },
    });

    console.log('✓ Created renters:', renter1.name, renter2.name, renter3.name);

    // Create sample payments for current month
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // John Doe - Paid in full
    await prisma.payment.create({
      data: {
        renterId: renter1.id,
        amount: new Prisma.Decimal(1200.00),
        date: new Date(currentYear, currentMonth - 1, 5),
        month: currentMonth,
        year: currentYear,
        status: 'PAID',
        notes: 'Paid via bank transfer',
      },
    });

    // Jane Smith - Partial payment
    await prisma.payment.create({
      data: {
        renterId: renter2.id,
        amount: new Prisma.Decimal(500.00),
        date: new Date(currentYear, currentMonth - 1, 10),
        month: currentMonth,
        year: currentYear,
        status: 'PARTIAL',
        notes: 'First installment',
      },
    });

    // Bob Johnson - No payment yet (PENDING)

    // Add some historical payments (last month)
    const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const lastMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear;

    await prisma.payment.create({
      data: {
        renterId: renter1.id,
        amount: new Prisma.Decimal(1200.00),
        date: new Date(lastMonthYear, lastMonth - 1, 5),
        month: lastMonth,
        year: lastMonthYear,
        status: 'PAID',
      },
    });

    await prisma.payment.create({
      data: {
        renterId: renter2.id,
        amount: new Prisma.Decimal(1000.00),
        date: new Date(lastMonthYear, lastMonth - 1, 8),
        month: lastMonth,
        year: lastMonthYear,
        status: 'PAID',
      },
    });

    await prisma.payment.create({
      data: {
        renterId: renter3.id,
        amount: new Prisma.Decimal(1100.00),
        date: new Date(lastMonthYear, lastMonth - 1, 15),
        month: lastMonth,
        year: lastMonthYear,
        status: 'PAID',
      },
    });

    console.log('✓ Created sample payments');
    console.log('\n🎉 Seed completed successfully!');
    console.log('\nDefault login credentials:');
    console.log('Email: admin@renttracker.com');
    console.log('Password: admin123');
    console.log('\n⚠️  Please change these credentials in production!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seed()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
