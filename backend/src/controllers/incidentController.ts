import { Response } from 'express';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export async function getIncidents(req: AuthenticatedRequest, res: Response) {
  const { search } = req.query;

  try {
    const searchString = typeof search === 'string' ? search : '';

    const incidents = await prisma.incident.findMany({
      where: searchString
        ? {
            OR: [
              { title: { contains: searchString, mode: 'insensitive' } },
              { description: { contains: searchString, mode: 'insensitive' } },
            ],
          }
        : {},
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json(incidents);
  } catch (error) {
    console.error('Error fetching incidents:', error);
    return res.status(500).json({ message: 'Failed to retrieve incidents.' });
  }
}

export async function createIncident(req: AuthenticatedRequest, res: Response) {
  const { title, description, severity, status } = req.body;

  if (!title || !description || !severity || !status) {
    return res.status(400).json({ message: 'Title, description, severity, and status are required.' });
  }

  const validSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  const validStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

  if (!validSeverities.includes(severity.toUpperCase())) {
    return res.status(400).json({ message: 'Invalid severity value.' });
  }

  if (!validStatuses.includes(status.toUpperCase())) {
    return res.status(400).json({ message: 'Invalid status value.' });
  }

  try {
    const incident = await prisma.incident.create({
      data: {
        title,
        description,
        severity: severity.toUpperCase(),
        status: status.toUpperCase(),
      },
    });

    return res.status(201).json(incident);
  } catch (error) {
    console.error('Error creating incident:', error);
    return res.status(500).json({ message: 'Failed to create incident.' });
  }
}

export async function updateIncident(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;
  const { title, description, severity, status } = req.body;

  try {
    const existing = await prisma.incident.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Incident not found.' });
    }

    const validSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    const validStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

    const dataToUpdate: any = {};
    if (title !== undefined) dataToUpdate.title = title;
    if (description !== undefined) dataToUpdate.description = description;
    
    if (severity !== undefined) {
      if (!validSeverities.includes(severity.toUpperCase())) {
        return res.status(400).json({ message: 'Invalid severity value.' });
      }
      dataToUpdate.severity = severity.toUpperCase();
    }

    if (status !== undefined) {
      if (!validStatuses.includes(status.toUpperCase())) {
        return res.status(400).json({ message: 'Invalid status value.' });
      }
      dataToUpdate.status = status.toUpperCase();
    }

    const updated = await prisma.incident.update({
      where: { id },
      data: dataToUpdate,
    });

    return res.status(200).json(updated);
  } catch (error) {
    console.error('Error updating incident:', error);
    return res.status(500).json({ message: 'Failed to update incident.' });
  }
}

export async function deleteIncident(req: AuthenticatedRequest, res: Response) {
  const { id } = req.params;

  try {
    const existing = await prisma.incident.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Incident not found.' });
    }

    await prisma.incident.delete({
      where: { id },
    });

    return res.status(200).json({ message: 'Incident deleted successfully.' });
  } catch (error) {
    console.error('Error deleting incident:', error);
    return res.status(500).json({ message: 'Failed to delete incident.' });
  }
}
