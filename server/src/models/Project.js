import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: null, trim: true },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    fullDescription: {
      type: String,
      default: '',
      trim: true,
      maxlength: 4000,
    },
    thumbnailUrl: {
      type: String,
      default: '',
      trim: true,
    },
    thumbnailPublicId: {
      type: String,
      default: null,
      trim: true,
    },
    screenshots: {
      type: [mediaAssetSchema],
      default: [],
    },
    technologies: {
      type: [String],
      default: [],
    },
    githubUrl: {
      type: String,
      default: null,
      trim: true,
    },
    liveUrl: {
      type: String,
      default: null,
      trim: true,
    },
    category: {
      type: String,
      default: 'Web Development',
      trim: true,
      maxlength: 80,
    },
    status: {
      type: String,
      enum: ['Completed', 'In Development', 'Details Pending'],
      default: 'Completed',
    },
    deployment: {
      frontend: { type: String, default: '', trim: true },
      backend: { type: String, default: '', trim: true },
    },
    highlights: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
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

projectSchema.index({ published: 1, featured: -1, displayOrder: 1, createdAt: -1 });

export const Project = mongoose.model('Project', projectSchema);
