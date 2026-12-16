import {z} from 'zod';
import type {Todo} from './todo.entity.js';

/** Public shape of a todo; the key identifies it in the API, the internal id stays inside. */
export const todoResponseSchema = z
  .object({
    key: z.string().meta({example: 'ZEN00001'}),
    title: z.string(),
    description: z.string().nullable(),
    completed: z.boolean(),
  })
  .meta({id: 'Todo'});

export type TodoResponse = z.infer<typeof todoResponseSchema>;

export function toTodoResponse(todo: Todo): TodoResponse {
  return {
    key: todo.key,
    title: todo.title,
    description: todo.description,
    completed: todo.completed,
  };
}
