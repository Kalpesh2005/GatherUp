import { Schema, model, Document, Types } from 'mongoose';

export interface ITicket extends Document {
  event: Types.ObjectId;
  name: string;
  description?: string;
  price: number; // in cents
  quantity: number; // total available
  sold: number; // number sold
  createdAt: Date;
  updatedAt: Date;
}

const TicketSchema = new Schema<ITicket>(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true }, // store amount in cents
    quantity: { type: Number, default: 0 },
    sold: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default model<ITicket>('Ticket', TicketSchema);