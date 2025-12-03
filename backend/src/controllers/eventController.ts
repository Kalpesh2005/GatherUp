import { Request, Response } from 'express';
import Event from '../models/Event';
import Ticket from '../models/Ticket';
import { sendUserNotification } from '../socket';

// create, update, delete and get implemented in previous routes but we expose controllers for clarity

export async function createEvent(req: Request, res: Response) {
  try {
    const organizerId = (req as any).user.id;
    const { title, description, startDate, endDate, venue, location, capacity } = req.body;
    if (!title || !startDate) return res.status(400).json({ message: 'title and startDate required' });

    const event = await Event.create({
      title,
      description,
      startDate,
      endDate,
      venue,
      location,
      capacity,
      organizer: organizerId
    });

    sendUserNotification(organizerId, 'event:created', { id: event._id, title: event.title });
    res.status(201).json({ event });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function updateEvent(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.organizer.toString() !== (req as any).user.id && (req as any).user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    Object.assign(event, req.body);
    await event.save();
    res.json({ event });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function deleteEvent(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.organizer.toString() !== (req as any).user.id && (req as any).user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await Ticket.deleteMany({ event: event._id });
    await event.deleteOne();
    res.json({ message: 'Event deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function getEvent(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const event = await Event.findById(id).lean();
    if (!event) return res.status(404).json({ message: 'Event not found' });
    const tickets = await Ticket.find({ event: event._id }).lean();
    res.json({ event, tickets });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function listEvents(req: Request, res: Response) {
  try {
    const { date, city, published, q } = req.query;
    const filter: any = {};
    if (published !== undefined) filter.published = published === 'true';
    if (date) {
      const d = new Date(String(date));
      filter.startDate = { $gte: d };
    }
    if (q) {
      filter.$text = { $search: String(q) };
    }
    if (city) filter['location.city'] = String(city);
    const events = await Event.find(filter).sort({ startDate: 1 }).lean();
    res.json({ events });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}