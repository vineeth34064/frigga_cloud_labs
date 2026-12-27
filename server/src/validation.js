import { z } from 'zod';
import { STATUSES } from './models/Application.js';
const date = z
  .string()
  .refine(
    (value) =>
      value === '' ||
      (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
        !Number.isNaN(Date.parse(value)) &&
        new Date(value).toISOString().slice(0, 10) === value),
    'Use a valid date in YYYY-MM-DD format',
  );
export const applicationInput = z
  .object({
    company: z.string().trim().min(1, 'Company is required').max(100),
    role: z.string().trim().min(1, 'Role is required').max(150),
    location: z.string().trim().max(100).default(''),
    status: z.enum(STATUSES).default('Saved'),
    url: z
      .string()
      .trim()
      .max(1000)
      .refine((value) => {
        if (!value) return true;
        try {
          return ['http:', 'https:'].includes(new URL(value).protocol);
        } catch {
          return false;
        }
      }, 'Use an http or https URL')
      .default(''),
    appliedDate: date.default(''),
    followUpDate: date.default(''),
    notes: z.string().trim().max(5000).default(''),
  })
  .strict();
