import { Schema, model } from 'mongoose';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

const eventSchema = new Schema(
  {
    eventCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    date: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    seatsAvailable: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);
eventSchema.index({ date: 1 });

export const Event = model('Event', eventSchema);
