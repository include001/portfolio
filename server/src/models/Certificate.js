import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    issuer: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    date: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      default: 'Certification',
      trim: true,
      maxlength: 80,
    },
    certificateId: {
      type: String,
      default: null,
      trim: true,
      maxlength: 120,
    },
    credentialUrl: {
      type: String,
      default: null,
      trim: true,
    },
    imageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: null,
      trim: true,
    },
    pdfUrl: {
      type: String,
      default: null,
      trim: true,
    },
    pdfPublicId: {
      type: String,
      default: null,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    published: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

certificateSchema.index({ published: 1, displayOrder: 1, createdAt: -1 });

export const Certificate = mongoose.model('Certificate', certificateSchema);
