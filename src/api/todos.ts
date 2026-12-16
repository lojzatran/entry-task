import {apiFetch} from './client';
import type {components, paths} from './schema';

export type Todo = components['schemas']['Todo'];
export type NewTodo = paths['/api/todos']['post']['requestBody']['content']['application/json'];
export type TodoChanges =
  paths['/api/todos/{key}']['patch']['requestBody']['content']['application/json'];

type TodoList = paths['/api/todos']['get']['responses'][200]['content']['application/json'];

const todoPath = (key: string) => `/api/todos/${encodeURIComponent(key)}`;

/**
 * The signed-in user's todos, ordered by key. The return type is spelled out so that typecheck
 * fails if the OpenAPI document stops describing the response and the generated type is unknown.
 */
export const listTodos = (): Promise<Todo[]> => apiFetch<TodoList>('/api/todos');

export const getTodo = (key: string) => apiFetch<Todo>(todoPath(key));

export const createTodo = (todo: NewTodo) => apiFetch<Todo>('/api/todos', 'POST', todo);

export const updateTodo = (key: string, changes: TodoChanges) =>
  apiFetch<Todo>(todoPath(key), 'PATCH', changes);

export const deleteTodo = (key: string) => apiFetch<void>(todoPath(key), 'DELETE');
