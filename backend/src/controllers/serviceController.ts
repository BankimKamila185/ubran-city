import { Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export async function getServices(req: AuthenticatedRequest, res: Response) {
  try {
    const services = await prisma.service.findMany({
      orderBy: { name: 'asc' },
    });
    return res.status(200).json(services);
  } catch (error) {
    console.error('Error fetching services:', error);
    return res.status(500).json({ message: 'Failed to retrieve services.' });
  }
}

export async function updateServiceStatus(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { status, uptime, responseTime } = req.body;

  try {
    const existing = await prisma.service.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Service not found.' });
    }

    const validStatuses = ['HEALTHY', 'WARNING', 'CRITICAL'];
    const dataToUpdate: any = {};

    if (status !== undefined) {
      if (!validStatuses.includes(status.toUpperCase())) {
        return res.status(400).json({ message: 'Invalid status value.' });
      }
      dataToUpdate.status = status.toUpperCase();
    }

    if (uptime !== undefined) {
      const parsedUptime = parseFloat(uptime);
      if (isNaN(parsedUptime) || parsedUptime < 0 || parsedUptime > 100) {
        return res.status(400).json({ message: 'Uptime must be a float between 0 and 100.' });
      }
      dataToUpdate.uptime = parsedUptime;
    }

    if (responseTime !== undefined) {
      const parsedLatency = parseInt(responseTime, 10);
      if (isNaN(parsedLatency) || parsedLatency < 0) {
        return res.status(400).json({ message: 'Response time must be a non-negative integer.' });
      }
      dataToUpdate.responseTime = parsedLatency;
    }

    const updated = await prisma.service.update({
      where: { id },
      data: dataToUpdate,
    });

    return res.status(200).json(updated);
  } catch (error) {
    console.error('Error updating service:', error);
    return res.status(500).json({ message: 'Failed to update service status.' });
  }
}
