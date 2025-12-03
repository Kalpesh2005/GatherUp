export interface Vendor {
  _id?: string;
  id?: string;
  name: string;
  type: 'food' | 'decoration' | 'security' | 'media';
  contact: {
    email: string;
    phone: string;
  };
  organizer: string | { _id: string; name: string; email: string };
  rating: number;
  status: 'active' | 'inactive' | 'pending';
  user?: string;
  createdAt?: string;
  updatedAt?: string;
  performance?: {
    completionRate: number;
    averageRating: number;
    tasksCompleted: number;
    onTimeCompletionRate: number;
  };
}

export type VendorType = Vendor['type'];
