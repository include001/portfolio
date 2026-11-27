import mongoose from 'mongoose';

export const SKILL_CATEGORIES = [
  'Frontend Development',
  'Backend Development',
  'Programming Languages',
  'Data Analytics',
  'Tools & Technologies',
  'Computer Science',
];

export const PROFICIENCY_LABELS = ['Beginner', 'Intermediate', 'Advanced'];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    category: {
      type: String,
      required: true,
      enum: SKILL_CATEGORIES,
    },
    icon: {
      type: String,
      default: 'Code2',
      trim: true,
      maxlength: 40,
    },
    proficiencyLabel: {
      type: String,
      enum: [...PROFICIENCY_LABELS, null],
      default: null,
    },
    tag: {
      type: String,
      default: '',
      trim: true,
      maxlength: 80,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    published: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

skillSchema.index({ published: 1, category: 1, displayOrder: 1 });

export const Skill = mongoose.model('Skill', skillSchema);
