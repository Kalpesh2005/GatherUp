import { Schema, model, Document, Types } from 'mongoose';
import { IUser } from './User';
import { IEvent } from './Event';

export type VendorType = 'food' | 'decoration' | 'security' | 'media';

export interface IVendor extends Document {
  name: string;
  type: VendorType;
  contact: {
    email: string;
    phone: string;
  };
  organizer: Types.ObjectId | IUser;
  rating: number;
  status: 'active' | 'inactive' | 'pending';
  user?: Types.ObjectId | IUser; // Link to User account if vendor has login
  createdAt: Date;
  updatedAt: Date;
}

const VendorSchema = new Schema<IVendor>(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['food', 'decoration', 'security', 'media'], required: true },
    contact: {
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    status: { type: String, enum: ['active', 'inactive', 'pending'], default: 'pending' },
    user: { type: Schema.Types.ObjectId, ref: 'User' }, // Optional link to User account
  },
  { timestamps: true }
);

export default model<IVendor>('Vendor', VendorSchema);

