import { Request, Response } from 'express';
import Ticket from '../models/Ticket';
import Event from '../models/Event';

export async function createTicket(req: Request, res: Response) {
  try {
    const { eventId } = req.params;
    const { name, description, price, quantity } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.organizer.toString() !== (req as any).user.id && (req as any).user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const ticket = await Ticket.create({
      event: event._id,
      name,
      description,
      price,
      quantity,
      sold: 0
    });

    res.status(201).json({ ticket });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function listTicketsForEvent(req: Request, res: Response) {
  try {
    const { eventId } = req.params;
    const tickets = await Ticket.find({ event: eventId }).lean();
    res.json({ tickets });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}