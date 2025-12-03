import { Request, Response } from 'express';
import Event from '../models/Event';
import Ticket from '../models/Ticket';
import Purchase from '../models/Purchase';
import User from '../models/User';

// simple admin analytics endpoints
export async function systemStats(req: Request, res: Response) {
  try {
    const usersCount = await User.countDocuments();
    const eventsCount = await Event.countDocuments();
    const ticketsCount = await Ticket.countDocuments();
    // total tickets sold across all ticket types
    const ticketsSoldAgg = await Ticket.aggregate([
      { $group: { _id: null, soldTotal: { $sum: '$sold' } } }
    ]);
    const ticketsSold = ticketsSoldAgg[0]?.soldTotal || 0;

    const sales = await Purchase.aggregate([
      { $match: { status: 'paid' } },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' },
          count: { $sum: 1 },
          adminTotal: { $sum: { $ifNull: ['$adminFee', { $multiply: ['$totalAmount', 0.05] }] } },
          organizerTotal: { $sum: { $ifNull: ['$organizerRevenue', { $multiply: ['$totalAmount', 0.95] }] } }
        }
      }
    ]);

    res.json({
      users: usersCount,
      events: eventsCount,
      tickets: ticketsCount,
      ticketsSold,
      sales: sales[0] || { total: 0, count: 0, adminTotal: 0, organizerTotal: 0 }
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}