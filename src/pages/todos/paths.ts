export const todoPath = (key: string) => `/todos/${encodeURIComponent(key)}`;

export const editTodoPath = (key: string) => `${todoPath(key)}/edit`;
