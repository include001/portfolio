import { z } from 'zod';
import { PROFICIENCY_LABELS, SKILL_CATEGORIES } from '../models/Skill.js';

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => (!val ? null : val))
  .refine(
    (val) =>
      val === null ||
      val.startsWith('/') ||
      /^https?:\/\/.+/i.test(val),
    { message: 'URL must start with http://, https://, or /' }
  );

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters long.')
    .max(128),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, 'Project title is required.').max(140),
  shortDescription: z
    .string()
    .trim()
    .min(5, 'Short description must be at least 5 characters.')
    .max(500),
  fullDescription: z.string().trim().max(4000).optional().default(''),
  thumbnailUrl: z.string().trim().optional().default(''),
  thumbnailPublicId: z.string().trim().nullable().optional().default(null),
  screenshots: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        publicId: z.string().trim().nullable().optional().default(null),
      })
    )
    .optional()
    .default([]),
  technologies: z.array(z.string().trim().min(1)).optional().default([]),
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
  category: z.string().trim().max(80).optional().default('Web Development'),
  status: z
    .enum(['Completed', 'In Development', 'Details Pending'])
    .optional()
    .default('Completed'),
  deployment: z
    .object({
      frontend: z.string().trim().max(80).optional().default(''),
      backend: z.string().trim().max(80).optional().default(''),
    })
    .optional()
    .default({ frontend: '', backend: '' }),
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const certificateSchema = z.object({
  title: z.string().trim().min(2, 'Certificate title is required.').max(180),
  issuer: z.string().trim().min(2, 'Issuing organization is required.').max(160),
  date: z.string().trim().min(2, 'Completion date is required.').max(80),
  category: z.string().trim().max(80).optional().default('Certification'),
  certificateId: z
    .string()
    .trim()
    .max(120)
    .nullable()
    .optional()
    .transform((v) => (!v ? null : v)),
  credentialUrl: optionalUrl,
  imageUrl: z.string().trim().optional().default(''),
  imagePublicId: z.string().trim().nullable().optional().default(null),
  pdfUrl: optionalUrl,
  pdfPublicId: z.string().trim().nullable().optional().default(null),
  description: z.string().trim().max(1000).optional().default(''),
  published: z.boolean().optional().default(true),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, 'Skill name is required.').max(100),
  category: z.enum(SKILL_CATEGORIES),
  icon: z.string().trim().max(40).optional().default('Code2'),
  proficiencyLabel: z
    .enum(PROFICIENCY_LABELS)
    .nullable()
    .optional()
    .default(null),
  tag: z.string().trim().max(80).optional().default(''),
  displayOrder: z.number().int().min(0).max(9999).optional().default(0),
  published: z.boolean().optional().default(true),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.').max(120),
  initials: z.string().trim().min(1).max(8).optional().default('RKV'),
  title: z.string().trim().min(2, 'Professional title is required.').max(160),
  heroRole: z.string().trim().max(100).optional().default('Web Developer'),
  heroSubtitle: z.string().trim().max(160).optional().default(''),
  heroIntro: z.string().trim().max(600).optional().default(''),
  aboutMe: z.string().trim().max(2000).optional().default(''),
  careerGoal: z.string().trim().max(600).optional().default(''),
  email: z.string().trim().email('Valid email is required.'),
  location: z.string().trim().max(100).optional().default('India'),
  college: z.string().trim().max(160).optional().default(''),
  collegeUrl: optionalUrl.transform((v) => v || 'https://ddugu.ac.in/'),
  degree: z.string().trim().max(160).optional().default(''),
  academicYear: z.string().trim().max(80).optional().default(''),
  educationStatus: z.string().trim().max(80).optional().default(''),
  github: optionalUrl.transform((v) => v || ''),
  linkedin: optionalUrl.transform((v) => v || ''),
  instagram: optionalUrl.transform((v) => v || ''),
  photoUrl: z.string().trim().optional().default('/assets/images/profile-cutout.png'),
  photoPublicId: z.string().trim().nullable().optional().default(null),
  aboutPhotoUrl: z.string().trim().optional().default(''),
  developmentApproach: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        description: z.string().trim().min(1),
      })
    )
    .optional(),
  learningJourney: z
    .array(
      z.object({
        phase: z.string().trim().min(1),
        title: z.string().trim().min(1),
        subtitle: z.string().trim().min(1),
        description: z.string().trim().min(1),
        accent: z.enum(['blue', 'violet']).default('blue'),
      })
    )
    .optional(),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Valid email address is required.').max(160),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters.').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
});
