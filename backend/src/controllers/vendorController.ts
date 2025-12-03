import { Request, Response } from 'express';
import Vendor from '../models/Vendor';
import Task from '../models/Task';
import Event from '../models/Event';
import { sendUserNotification } from '../socket';

const normalizeId = (value: any): string | null => {
  if (!value) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    if (value._id) return `${value._id}`;
    if (typeof value.toString === 'function') return value.toString();
  }
  return null;
};

export async function getVendors(req: Request, res: Response) {
  try {
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;
    
    let query: any = {};
    if (userRole === 'organizer') {
      query.organizer = userId;
    }
    
    const vendors = await Vendor.find(query).populate('organizer', 'name email').populate('user', 'name email');
    res.json({ vendors });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function getVendorById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const vendor = await Vendor.findById(id)
      .populate('organizer', 'name email')
      .populate('user', 'name email');
    
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    // Check permissions
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;
    const organizerId = normalizeId(vendor.organizer);
    if (userRole === 'organizer' && organizerId !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    res.json({ vendor });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function createVendor(req: Request, res: Response) {
  try {
    const organizerId = (req as any).user.id;
    const { name, type, contact, user } = req.body;
    
    if (!name || !type || !contact?.email || !contact?.phone) {
      return res.status(400).json({ message: 'name, type, and contact (email, phone) are required' });
    }
    
    const vendor = await Vendor.create({
      name,
      type,
      contact,
      organizer: organizerId,
      user: user || undefined,
    });
    
    res.status(201).json({ vendor });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function updateVendor(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const vendor = await Vendor.findById(id);
    
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;
    const organizerId = normalizeId(vendor.organizer);
    if (organizerId !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    Object.assign(vendor, req.body);
    await vendor.save();
    res.json({ vendor });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function deleteVendor(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const vendor = await Vendor.findById(id);
    
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;
    const organizerId = normalizeId(vendor.organizer);
    if (organizerId !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    // Delete associated tasks
    await Task.deleteMany({ vendorId: id });
    await vendor.deleteOne();
    
    res.json({ message: 'Vendor deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function getVendorTasks(req: Request, res: Response) {
  try {
    const { vendorId } = req.params;
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;
    
    const vendor = await Vendor.findById(vendorId);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    // Check permissions: organizer can see their vendor's tasks, vendor can see their own tasks
    const organizerId = normalizeId(vendor.organizer);
    if (userRole === 'organizer' && organizerId !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const vendorUserId = normalizeId(vendor.user);
    if (vendorUserId && vendorUserId !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    const tasks = await Task.find({ vendorId })
      .populate('eventId', 'title startDate')
      .populate('organizerId', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({ tasks });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function assignTask(req: Request, res: Response) {
  try {
    const organizerId = (req as any).user.id;
    const { vendorId } = req.params;
    const { eventId, title, description, dueDate } = req.body;
    
    if (!eventId || !title || !description || !dueDate) {
      return res.status(400).json({ message: 'eventId, title, description, and dueDate are required' });
    }
    
    const vendor = await Vendor.findById(vendorId);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    const vendorOrganizerId = normalizeId(vendor.organizer);
    if (vendorOrganizerId !== organizerId && (req as any).user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    
    const task = await Task.create({
      eventId,
      vendorId,
      organizerId,
      title,
      description,
      dueDate,
      status: 'pending',
    });
    
    // Notify vendor if they have a user account
    if (vendor.user) {
      sendUserNotification(vendor.user.toString(), 'task:assigned', {
        taskId: task._id,
        title: task.title,
        eventTitle: event.title,
      });
    }
    
    res.status(201).json({ task });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function updateTaskStatus(req: Request, res: Response) {
  try {
    const { taskId } = req.params;
    const { status } = req.body;
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;
    
    if (!['pending', 'accepted', 'rejected', 'in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const task = await Task.findById(taskId).populate('vendorId');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    
    const vendor = task.vendorId as any;
    const vendorOrganizerId = normalizeId(vendor.organizer);
    const vendorUserId = normalizeId(vendor.user);
    
    // Check permissions: vendor can update their own tasks, organizer can update their vendor's tasks
    if (userRole === 'organizer') {
      const taskOrganizerId = normalizeId(task.organizerId);
      if (taskOrganizerId !== userId && userRole !== 'admin') {
        return res.status(403).json({ message: 'Forbidden' });
      }
    } else if (vendorUserId && vendorUserId !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    task.status = status;
    await task.save();
    
    // Notify organizer when vendor accepts/rejects/completes task
    if (['accepted', 'rejected', 'completed'].includes(status)) {
      sendUserNotification(task.organizerId.toString(), 'task:status-updated', {
        taskId: task._id,
        title: task.title,
        status: task.status,
      });
    }
    
    res.json({ task });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function submitTaskCompletion(req: Request, res: Response) {
  try {
    const { taskId } = req.params;
    const { photos, notes } = req.body;
    const userId = (req as any).user.id;
    
    const task = await Task.findById(taskId).populate('vendorId');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    
    const vendor = task.vendorId as any;
    
    // Only vendor can submit completion
    const vendorUserId = normalizeId(vendor.user);
    if (vendorUserId && vendorUserId !== userId && (req as any).user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    task.completionProof = {
      photos: photos || [],
      notes: notes || '',
      completedAt: new Date(),
    };
    task.status = 'completed';
    await task.save();
    
    // Notify organizer
    sendUserNotification(task.organizerId.toString(), 'task:completed', {
      taskId: task._id,
      title: task.title,
    });
    
    res.json({ task });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

export async function getVendorPerformance(req: Request, res: Response) {
  try {
    const { vendorId } = req.params;
    
    const vendor = await Vendor.findById(vendorId);
    if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
    
    const tasks = await Task.find({ vendorId });
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const onTimeTasks = tasks.filter(t => {
      if (t.status !== 'completed' || !t.completionProof?.completedAt) return false;
      return new Date(t.completionProof.completedAt) <= new Date(t.dueDate);
    }).length;
    
    const performance = {
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      averageRating: vendor.rating,
      tasksCompleted: completedTasks,
      onTimeCompletionRate: completedTasks > 0 ? Math.round((onTimeTasks / completedTasks) * 100) : 0,
    };
    
    res.json({ performance });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
}

