import { VendorsAPI } from '@/lib/api';
import { Vendor, Task } from '../types/vendor.types';

// Re-export for backward compatibility
export const vendorApi = {
  // Vendor Management
  getVendors: async (): Promise<Vendor[]> => {
    return VendorsAPI.list();
  },

  getVendorById: async (id: string): Promise<Vendor> => {
    return VendorsAPI.get(id);
  },

  createVendor: async (vendorData: Omit<Vendor, 'id' | 'tasks' | 'performance'>): Promise<Vendor> => {
    return VendorsAPI.create(vendorData);
  },

  updateVendor: async (id: string, updates: Partial<Vendor>): Promise<Vendor> => {
    return VendorsAPI.update(id, updates);
  },

  // Task Management
  getVendorTasks: async (vendorId: string): Promise<Task[]> => {
    return VendorsAPI.getTasks(vendorId);
  },

  assignTask: async (vendorId: string, taskData: Omit<Task, 'id' | 'status'>): Promise<Task> => {
    return VendorsAPI.assignTask(vendorId, taskData);
  },

  updateTaskStatus: async (taskId: string, status: Task['status']): Promise<Task> => {
    return VendorsAPI.updateTaskStatus(taskId, status);
  },

  submitTaskCompletion: async (
    taskId: string,
    data: { photos: string[]; notes: string }
  ): Promise<Task> => {
    return VendorsAPI.submitTaskCompletion(taskId, data);
  },

  // Performance
  getVendorPerformance: async (vendorId: string) => {
    return VendorsAPI.getPerformance(vendorId);
  },
};

export default vendorApi;
