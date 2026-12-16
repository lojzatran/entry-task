import {z} from 'zod';

export const violationSchema = z.object({
  /** Dot path of the invalid field, e.g. `title`; absent when the whole body is invalid. */
  field: z.string().optional(),
  message: z.string(),
});

/** RFC 9457 (formerly 7807) problem details body, as every error response carries it. */
export const problemDetailsSchema = z.object({
  type: z.string(),
  title: z.string(),
  status: z.number().int().min(400).max(599),
  detail: z.string().optional(),
  /** Only on 400, one entry per invalid field. */
  violations: z.array(violationSchema).optional(),
});

export type Violation = z.infer<typeof violationSchema>;
export type ProblemDetails = z.infer<typeof problemDetailsSchema>;
