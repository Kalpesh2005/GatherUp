import { Schema, model, Document, Types } from 'mongoose';

export interface IPurchaseItem {
  ticket: Types.ObjectId;
  quantity: number;
  price: number; // snapshot price in cents
}

export interface IPurchase extends Document {
  purchaser: Types.ObjectId;
  items: IPurchaseItem[];
  totalAmount: number; // cents
  adminFee?: number;
  organizerRevenue?: number;
  status: 'pending' | 'paid' | 'failed';
  stripePaymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PurchaseItemSchema = new Schema<IPurchaseItem>(
  {
    ticket: { type: Schema.Types.ObjectId, ref: 'Ticket', required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true }
  },
  { _id: false }
);

const PurchaseSchema = new Schema<IPurchase>(
  {
    purchaser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [PurchaseItemSchema], required: true },
  totalAmount: { type: Number, required: true },
  adminFee: { type: Number, required: false },
  organizerRevenue: { type: Number, required: false },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    stripePaymentId: { type: String }
  },
  { timestamps: true }
);

export default model<IPurchase>('Purchase', PurchaseSchema);