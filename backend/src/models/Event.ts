import { Schema, model, Document, Types } from 'mongoose';
import { IUser } from './User';

export interface ILocation {
  address?: string;
  city?: string;
  country?: string;
  coordinates?: { lat: number; lng: number };
}

export interface IEvent extends Document {
  title: string;
  description?: string;
  organizer: Types.ObjectId | IUser;
  startDate: Date;
  endDate?: Date;
  venue?: string;
  location?: ILocation;
  capacity?: number;
  tickets: Types.ObjectId[];
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LocationSchema = new Schema<ILocation>({
  address: String,
  city: String,
  country: String,
  coordinates: {
    lat: Number,
    lng: Number
  }
});

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true },
    description: { type: String },
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    venue: { type: String },
    location: { type: LocationSchema },
    capacity: { type: Number },
    tickets: [{ type: Schema.Types.ObjectId, ref: 'Ticket' }],
    published: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default model<IEvent>('Event', EventSchema);