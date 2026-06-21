import { Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import logger from '../utils/logger';

export async function getAlerts(req: AuthenticatedRequest, res: Response) {
  try {
    const alerts = await prisma.alert.findMany({
      orderBy: { timestamp: 'desc' },
    });
    return res.status(200).json(alerts);
  } catch (error) {
    logger.error({ err: error }, 'Failed to fetch alerts');
    return res.status(500).json({ message: 'Failed to retrieve alerts.' });
  }
}

export async function createAlert(req: AuthenticatedRequest, res: Response) {
  const { title, severity } = req.body;

  if (!title || !severity) {
    return res.status(400).json({ message: 'Title and severity are required.' });
  }

  const validSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  if (!validSeverities.includes(severity.toUpperCase())) {
    return res.status(400).json({ message: 'Invalid severity value.' });
  }

  try {
    const alert = await prisma.alert.create({
      data: {
        title,
        severity: severity.toUpperCase(),
        status: 'ACTIVE',
      },
    });
    return res.status(201).json(alert);
  } catch (error) {
    logger.error({ err: error }, 'Failed to create alert');
    return res.status(500).json({ message: 'Failed to create alert.' });
  }
}

export async function resolveAlert(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const existing = await prisma.alert.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Alert not found.' });
    }

    const updated = await prisma.alert.update({
      where: { id },
      data: {
        status: 'RESOLVED',
      },
    });

    return res.status(200).json(updated);
  } catch (error) {
    logger.error({ err: error, alertId: id }, 'Failed to resolve alert');
    return res.status(500).json({ message: 'Failed to resolve alert.' });
  }
}
