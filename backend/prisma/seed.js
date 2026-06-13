"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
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
        console.log('Admin user created successfully.');
    }
    else {
        console.log('Admin user already exists.');
    }
    // 2. Seed Services
    const servicesData = [
        { name: 'Transport Service', status: 'HEALTHY', uptime: 99.8, responseTime: 120 },
        { name: 'Utility Service', status: 'HEALTHY', uptime: 99.5, responseTime: 85 },
        { name: 'Emergency Service', status: 'WARNING', uptime: 98.7, responseTime: 245 },
        { name: 'Environment Service', status: 'HEALTHY', uptime: 99.9, responseTime: 95 },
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
    console.log('Core services seeded.');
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
        console.log('Sample incidents seeded.');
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
        console.log('Sample alerts seeded.');
    }
    console.log('Database seeding completed successfully.');
}
main()
    .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
