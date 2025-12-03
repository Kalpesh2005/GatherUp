import { Schema, model, Document, Types } from 'mongoose';
import { IVendor } from './Vendor';
import { IEvent } from './Event';

export interface ICompletionProof {
  photos: string[];
  notes: string;
  completedAt: Date;
}

export interface ITask extends Document {
  eventId: Types.ObjectId | IEvent;
  vendorId: Types.ObjectId | IVendor;
  organizerId: Types.ObjectId;
  title: string;
  description: string;
  status: 'pending' | 'accepted' | 'rejected' | 'in_progress' | 'completed';
  assignedDate: Date;
  dueDate: Date;
  completionProof?: ICompletionProof;
  createdAt: Date;
  updatedAt: Date;
}

const CompletionProofSchema = new Schema<ICompletionProof>({
  photos: [{ type: String }],
  notes: { type: String, default: '' },
  completedAt: { type: Date },
});

const TaskSchema = new Schema<ITask>(
  {
    eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true },
    organizerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'in_progress', 'completed'],
      default: 'pending',
    },
    assignedDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    completionProof: { type: CompletionProofSchema },
  },
  { timestamps: true }
);

export default model<ITask>('Task', TaskSchema);

