import { Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import logger from '../utils/logger';
import { getMumbaiTelemetry } from '../utils/mumbaiTelemetry';

export async function getDashboardStats(req: AuthenticatedRequest, res: Response) {
  try {
    const mumbai = await getMumbaiTelemetry();

    // Dynamically update database status of Environment Service based on Mumbai AQI
    try {
      await prisma.service.update({
        where: { name: 'Environment Service' },
        data: {
          status: mumbai.status,
          responseTime: Math.round(mumbai.pm25 + 70), // Latency based on PM2.5 metric
        },
      });
    } catch (error) {
      logger.error({ err: error }, 'Failed to sync Environment Service telemetry');
    }

    // Automatically trigger an active alert in database if Mumbai AQI is elevated
    if (mumbai.status !== 'HEALTHY') {
      const existingAlert = await prisma.alert.findFirst({
        where: {
          title: 'AQI Warning - Mumbai Core',
          status: 'ACTIVE',
        },
      });
      if (!existingAlert) {
        await prisma.alert.create({
          data: {
            title: 'AQI Warning - Mumbai Core',
            severity: mumbai.status === 'CRITICAL' ? 'CRITICAL' : 'MEDIUM',
            status: 'ACTIVE',
          },
        });
      }
    }

    const totalServices = await prisma.service.count();

    const activeIncidents = await prisma.incident.count({
      where: {
        status: {
          in: ['OPEN', 'IN_PROGRESS'],
        },
      },
    });

    const openAlerts = await prisma.alert.count({
      where: {
        status: 'ACTIVE',
      },
    });

    const resolvedIncidents = await prisma.incident.count({
      where: {
        status: 'RESOLVED',
      },
    });

    const services = await prisma.service.findMany({
      orderBy: { name: 'asc' },
    });

    return res.status(200).json({
      stats: {
        totalServices,
        activeIncidents,
        openAlerts,
        resolvedIncidents,
      },
      services,
      mumbai,
    });
  } catch (error) {
    logger.error({ err: error }, 'Failed to fetch dashboard stats');
    return res.status(500).json({ message: 'Failed to retrieve dashboard data.' });
  }
}
