import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import logger from '../src/utils/logger';

const prisma = new PrismaClient();

async function main() {
  logger.info('Seeding database');

  // 1. Seed Admin User
  const adminUsername = 'admin';
  const adminPasswordPlain = 'MetroCoreAdmin2026!';
  const existingUser = await prisma.user.findUnique({
    where: { username: adminUsername },
  });

  if (!existingUser) {
    const hashedPassword = await bcrypt.hash(adminPasswordPlain, 10);
    await prisma.user.create({
      data: {
        username: adminUsername,
        password: hashedPassword,
      },
    });
    logger.info('Admin user created successfully');
  } else {
    logger.info('Admin user already exists');
  }

  // 2. Seed Services
  const servicesData = [
    { name: 'Transport Service', status: 'HEALTHY', uptime: 99.8, responseTime: 120 },
    { name: 'Utility Service', status: 'HEALTHY', uptime: 99.5, responseTime: 85 },
    { name: 'Emergency Service', status: 'WARNING', uptime: 98.7, responseTime: 245 },
    { name: 'Environment Service', status: 'HEALTHY', uptime: 99.9, responseTime: 95 },
    { name: 'Power Grid Service', status: 'HEALTHY', uptime: 99.7, responseTime: 45 },
    { name: 'Waste Management Service', status: 'HEALTHY', uptime: 98.5, responseTime: 180 },
    { name: 'Water Supply & Reservoir', status: 'HEALTHY', uptime: 99.9, responseTime: 35 },
  ];

  for (const service of servicesData) {
    await prisma.service.upsert({
      where: { name: service.name },
      update: {
        status: service.status,
        uptime: service.uptime,
        responseTime: service.responseTime,
      },
      create: service,
    });
  }
  logger.info('Core services seeded');

  // 3. Seed Incidents (if table is empty)
  const incidentCount = await prisma.incident.count();
  if (incidentCount === 0) {
    await prisma.incident.createMany({
      data: [
        {
          title: 'Power Grid Fluctuation Sector 4',
          description: 'Voltage fluctuations detected in Sector 4 substation. Automated regulators engaged.',
          severity: 'CRITICAL',
          status: 'OPEN',
        },
        {
          title: 'Water Main Leak on Main St',
          description: 'Pressure loss reported on 8-inch main near intersection. Repair crew dispatched.',
          severity: 'HIGH',
          status: 'IN_PROGRESS',
        },
        {
          title: 'Traffic Congestion Route 9 Southbound',
          description: 'Minor fender-bender blocking left lane. Road cleared within 30 minutes.',
          severity: 'MEDIUM',
          status: 'RESOLVED',
        },
        {
          title: 'Public WiFi AP Offline - Central Plaza',
          description: 'Access point AP-102 failed to respond to ping checks. Scheduled for swap.',
          severity: 'LOW',
          status: 'OPEN',
        },
      ],
    });
    logger.info('Sample incidents seeded');
  }

  // 4. Seed Alerts (if table is empty)
  const alertCount = await prisma.alert.count();
  if (alertCount === 0) {
    await prisma.alert.createMany({
      data: [
        {
          title: 'Power Usage High - Grid Sector 4',
          severity: 'CRITICAL',
          status: 'ACTIVE',
        },
        {
          title: 'Traffic Congestion - Downtown Corridor',
          severity: 'MEDIUM',
          status: 'ACTIVE',
        },
        {
          title: 'AQI Warning - Industrial Zone',
          severity: 'LOW',
          status: 'ACTIVE',
        },
        {
          title: 'Emergency Response Delay - Station 3',
          severity: 'HIGH',
          status: 'RESOLVED',
        },
      ],
    });
    logger.info('Sample alerts seeded');
  }

  logger.info('Database seeding completed successfully');
}

main()
  .catch((e) => {
    logger.error({ err: e }, 'Error during seeding');
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
