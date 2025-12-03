export type VendorType = 'food' | 'decoration' | 'security' | 'media';

export interface Vendor {
  _id?: string;
  id?: string;
  name: string;
  type: VendorType;
  contact: {
    email: string;
    phone: string;
  };
  rating: number;
  status: 'active' | 'inactive' | 'pending';
  organizer?: any;
  user?: any;
  tasks?: Task[];
  performance?: PerformanceMetrics;
  createdAt?: string;
  updatedAt?: string;
}

export interface Task {
  _id?: string;
  id?: string;
  eventId: string | any;
  vendorId?: string | any;
  organizerId?: string | any;
  title: string;
  description: string;
  status: 'pending' | 'accepted' | 'rejected' | 'in_progress' | 'completed';
  assignedDate: string | Date;
  dueDate: string | Date;
  completionProof?: {
    photos: string[];
    notes: string;
    completedAt: string | Date;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface PerformanceMetrics {
  completionRate: number;
  averageRating: number;
  tasksCompleted: number;
  onTimeCompletionRate: number;
}
