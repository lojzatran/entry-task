import {z} from 'zod';

const title = z.string().trim().min(1).max(255);
/** Blank clears the description, the same as null; the service stores both as null. */
const description = z.string().trim().max(5000).nullable();

export const createTodoSchema = z.object({
  title,
  description: description.optional(),
});

export const updateTodoSchema = z
  .object({title, description, completed: z.boolean()})
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Provide at least one field to change')
  // The refinement has no JSON Schema form, so the OpenAPI document gets it spelled out.
  .meta({minProperties: 1});

export type CreateTodo = z.infer<typeof createTodoSchema>;
export type UpdateTodo = z.infer<typeof updateTodoSchema>;
