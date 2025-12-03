import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Ticket from '../models/Ticket';
import Purchase from '../models/Purchase';
import { sendUserNotification } from '../socket';
import { processDemoPayment } from '../services/payment';

export async function purchaseTickets(req: Request, res: Response) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const purchaserId = (req as any).user.id;
    const { items } = req.body;
    // Debug logs: record incoming request for purchases to help diagnose 400 errors
    try {
      console.log('[purchaseTickets] purchaserId=', purchaserId);
      console.log('[purchaseTickets] incoming items=', JSON.stringify(items));
    } catch (e) {
      console.error('[purchaseTickets] logging error', e);
    }
    if (!Array.isArray(items) || items.length === 0) {
      await session.abortTransaction();
      session.endSession();
      console.error('[purchaseTickets] No items in request body');
      return res.status(400).json({ message: 'No items' });
    }

    const ticketIds = items.map((i: any) => i.ticketId);
    const tickets = await Ticket.find({ _id: { $in: ticketIds } }).session(session);
    const ticketMap: any = {};
    tickets.forEach((t) => (ticketMap[t._id.toString()] = t));

    let total = 0;
    for (const it of items) {
      const t = ticketMap[it.ticketId];
      if (!t) {
        await session.abortTransaction();
        session.endSession();
        console.error('[purchaseTickets] Ticket not found:', it.ticketId);
        return res.status(404).json({ message: `Ticket ${it.ticketId} not found`, details: { ticketId: it.ticketId } });
      }

      // Normalize quantity: allow missing or empty string to mean 1 (for client convenience)
      let qtyRaw: any = it.quantity;
      let qty: number;
      if (qtyRaw === undefined || qtyRaw === null || (typeof qtyRaw === 'string' && qtyRaw.trim() === '')) {
        qty = 1;
      } else {
        qty = Number(qtyRaw);
      }

      if (!Number.isFinite(qty) || qty <= 0) {
        await session.abortTransaction();
        session.endSession();
        console.error('[purchaseTickets] Invalid quantity for ticket', it.ticketId, 'qty=', it.quantity);
        return res.status(400).json({ message: 'Quantity must be > 0', details: { ticketId: it.ticketId, quantity: it.quantity } });
      }

      if (t.quantity - t.sold < qty) {
        await session.abortTransaction();
        session.endSession();
        console.error('[purchaseTickets] Not enough tickets for', t._id.toString(), 'requested=', qty, 'available=', t.quantity - t.sold);
        return res.status(400).json({ message: `Not enough tickets for ${t.name}`, details: { ticketId: it.ticketId, requested: qty, available: t.quantity - t.sold } });
      }

      total += qty * t.price;
      // update the item quantity to the normalized number for use later
      it.quantity = qty;
    }

    // Payment processing (demo)
    const paymentResult = await processDemoPayment({ amount: total, purchaserId });
    if (!paymentResult.success) {
      await session.abortTransaction();
      session.endSession();
      return res.status(402).json({ message: 'Payment failed' });
    }

    const purchaseItems = items.map((it: any) => ({
      ticket: it.ticketId,
      quantity: it.quantity,
      price: ticketMap[it.ticketId].price
    }));

    for (const it of items) {
      const t = ticketMap[it.ticketId];
      t.sold += Number(it.quantity);
      await t.save({ session });
    }

    // Calculate platform fee (5%) and organizer revenue
    const adminFee = Number((total * 0.05).toFixed(2));
    const organizerRevenue = Number((total - adminFee).toFixed(2));

    const [purchase] = await Purchase.create(
      [
        {
          purchaser: purchaserId,
          items: purchaseItems,
          totalAmount: total,
          adminFee,
          organizerRevenue,
          status: 'paid',
          stripePaymentId: paymentResult.paymentId
        }
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    console.log('[purchaseTickets] purchase created id=', purchase._id, 'total=', total);

    // notify purchaser
    sendUserNotification(purchaserId, 'purchase:created', { purchaseId: purchase._id, total });
    // notify global listeners (admins) so dashboards can refresh
    try {
      const { sendGlobalNotification } = require('../socket');
      if (sendGlobalNotification) sendGlobalNotification('purchase:created', { purchaseId: purchase._id, total });
    } catch (e) {
      // ignore if socket helper missing
    }

    res.status(201).json({ purchase });
  } catch (err: any) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ error: err.message });
  }
}

export async function myPurchases(req: Request, res: Response) {
  try {
    const purchases = await Purchase.find({ purchaser: (req as any).user.id })
      .populate({
        path: 'items.ticket',
        populate: {
          path: 'event'
        }
      })
      .sort({ createdAt: -1 });
    res.json({ purchases });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function organizerPurchases(req: Request, res: Response) {
  try {
    const organizerId = (req as any).user.id;

    // Find events by this organizer
    const Event = require('../models/Event').default;
    const Ticket = require('../models/Ticket').default;

    const events = await Event.find({ organizer: organizerId }).select('_id');
    const eventIds = events.map((e: any) => e._id);

    // Find tickets that belong to these events
    const tickets = await Ticket.find({ event: { $in: eventIds } }).select('_id');
    const ticketIds = tickets.map((t: any) => t._id);

    // Find purchases that include these tickets
    const purchases = await Purchase.find({ 'items.ticket': { $in: ticketIds }, status: 'paid' })
      .populate({ path: 'items.ticket', populate: { path: 'event' } })
      .populate({ path: 'purchaser' })
      .sort({ createdAt: -1 });

    res.json({ purchases });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}