/**
 * Simple script to create a test user
 * Run with: node create-user.js
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createUser() {
  try {
    // Check if user exists
    const existing = await prisma.user.findUnique({
      where: { email: 'admin@renttracker.com' }
    });

    if (existing) {
      console.log('✓ User already exists:');
      console.log(`  Email: ${existing.email}`);
      console.log(`  Name: ${existing.name}`);
      console.log(`  ID: ${existing.id}`);
      return;
    }

    // Create user
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const user = await prisma.user.create({
      data: {
        email: 'admin@renttracker.com',
        password: hashedPassword,
        name: 'Admin User'
      }
    });

    console.log('✓ User created successfully:');
    console.log(`  Email: ${user.email}`);
    console.log(`  Password: password123`);
    console.log(`  Name: ${user.name}`);
    console.log(`  ID: ${user.id}`);
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createUser();
