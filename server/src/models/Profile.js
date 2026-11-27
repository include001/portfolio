import mongoose from 'mongoose';

const approachItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const journeyStepSchema = new mongoose.Schema(
  {
    phase: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    accent: { type: String, enum: ['blue', 'violet'], default: 'blue' },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'primary',
      unique: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    initials: { type: String, default: 'RKV', trim: true, maxlength: 8 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    heroRole: { type: String, default: 'Web Developer', trim: true, maxlength: 100 },
    heroSubtitle: {
      type: String,
      default: 'Building Modern Web Experiences',
      trim: true,
      maxlength: 160,
    },
    heroIntro: { type: String, default: '', trim: true, maxlength: 600 },
    aboutMe: { type: String, default: '', trim: true, maxlength: 2000 },
    careerGoal: { type: String, default: '', trim: true, maxlength: 600 },
    email: { type: String, required: true, trim: true, lowercase: true },
    location: { type: String, default: 'India', trim: true, maxlength: 100 },
    college: { type: String, default: 'DDU Gorakhpur University', trim: true, maxlength: 160 },
    collegeUrl: { type: String, default: 'https://ddugu.ac.in/', trim: true },
    degree: {
      type: String,
      default: 'B.Tech – Information Technology',
      trim: true,
      maxlength: 160,
    },
    academicYear: { type: String, default: '', trim: true, maxlength: 80 },
    educationStatus: { type: String, default: 'Currently Pursuing', trim: true, maxlength: 80 },
    github: { type: String, default: '', trim: true },
    linkedin: { type: String, default: '', trim: true },
    instagram: { type: String, default: 'https://www.instagram.com/4507rajkumar/', trim: true },
    photoUrl: { type: String, default: '/assets/images/profile-cutout.png', trim: true },
    photoPublicId: { type: String, default: null, trim: true },
    aboutPhotoUrl: { type: String, default: '/assets/images/profile-cutout.png', trim: true },
    resumeUrl: {
      type: String,
      default: '/assets/resume/Raj_Kumar_Verma_Resume.pdf',
      trim: true,
    },
    resumePublicId: { type: String, default: null, trim: true },
    resumeFileName: {
      type: String,
      default: 'Raj_Kumar_Verma_Resume.pdf',
      trim: true,
    },
    resumeUpdatedAt: { type: Date, default: null },
    isResumePlaceholder: { type: Boolean, default: true },
    developmentApproach: { type: [approachItemSchema], default: [] },
    learningJourney: { type: [journeyStepSchema], default: [] },
  },
  { timestamps: true }
);

export const Profile = mongoose.model('Profile', profileSchema);
