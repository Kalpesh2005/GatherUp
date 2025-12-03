// Very small analytics helpers (server-side counters). For more advanced analytics use an external service.
import Purchase from '../models/Purchase';
import Event from '../models/Event';
import User from '../models/User';

export async function salesSummary() {
  const sales = await Purchase.aggregate([
    { $match: { status: 'paid' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' }, count: { $sum: 1 } } }
  ]);
  return sales[0] || { total: 0, count: 0 };
}

export async function eventsCount() {
  return Event.countDocuments();
}

export async function usersCount() {
  return User.countDocuments();
}