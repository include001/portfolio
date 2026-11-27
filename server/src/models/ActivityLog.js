import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true, trim: true, maxlength: 100 },
    entityType: {
      type: String,
      required: true,
      enum: ['Project', 'Certificate', 'Skill', 'Profile', 'Resume', 'Message', 'Auth', 'Media'],
    },
    entityTitle: { type: String, default: '', trim: true, maxlength: 180 },
    details: { type: String, default: '', trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
