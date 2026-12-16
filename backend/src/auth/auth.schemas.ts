import {z} from 'zod';

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(32)
    .regex(/^[A-Za-z0-9._-]+$/, 'Use only letters, digits, dots, dashes and underscores'),
  password: z.string().min(8).max(128),
});

/** Login does not repeat the registration rules, so a malformed attempt is simply a wrong one. */
export const loginSchema = z.object({
  username: z.string().trim().min(1).max(64),
  password: z.string().min(1).max(128),
});

export type Credentials = z.infer<typeof loginSchema>;
