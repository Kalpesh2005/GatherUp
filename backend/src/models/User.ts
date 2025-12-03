import { Schema, model, Document } from 'mongoose';

export type UserRole = 'admin' | 'organizer' | 'attendee';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'organizer', 'attendee'], default: 'attendee' }
  },
  { timestamps: true }
);

export default model<IUser>('User', UserSchema);