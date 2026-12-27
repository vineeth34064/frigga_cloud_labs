import mongoose from 'mongoose';
export const STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Closed'];
const schema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 150 },
    location: { type: String, trim: true, default: '', maxlength: 100 },
    status: { type: String, enum: STATUSES, default: 'Saved' },
    url: { type: String, default: '', maxlength: 1000 },
    appliedDate: { type: String, default: '' },
    followUpDate: { type: String, default: '' },
    notes: { type: String, default: '', maxlength: 5000 },
  },
  { timestamps: true, versionKey: false },
);
schema.index({ updatedAt: -1 });
export const Application = mongoose.model('Application', schema);
