import type {Todo} from './todo.entity.js';

/** Public shape of a todo; the key identifies it in the API, the internal id stays inside. */
export interface TodoResponse {
  key: string;
  title: string;
  description: string | null;
  completed: boolean;
}

export function toTodoResponse(todo: Todo): TodoResponse {
  return {
    key: todo.key,
    title: todo.title,
    description: todo.description,
    completed: todo.completed,
  };
}
