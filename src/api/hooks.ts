import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {getCurrentUser, login, logout, register} from './auth';
import {setSignedInUser, queryKeys} from './queryClient';
import {
  createTodo,
  deleteTodo,
  getTodo,
  listTodos,
  updateTodo,
  type Todo,
  type TodoChanges,
} from './todos';

/** The signed-in user; data is null without a session. */
export const useCurrentUser = () =>
  useQuery({queryKey: queryKeys.me, queryFn: getCurrentUser, staleTime: Infinity});

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: (user) => setSignedInUser(queryClient, user),
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: register,
    onSuccess: (user) => setSignedInUser(queryClient, user),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => setSignedInUser(queryClient, null),
  });
}

export const useTodos = () => useQuery({queryKey: queryKeys.todos, queryFn: listTodos});

export const useTodo = (key: string) =>
  useQuery({queryKey: queryKeys.todo(key), queryFn: () => getTodo(key)});

export function useCreateTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTodo,
    onSuccess: (todo) => {
      queryClient.setQueryData(queryKeys.todo(todo.key), todo);
      // The list is ordered by key, and a new key is the user's highest. Without a cached list
      // there is nothing to change: the list page fetches it when it opens.
      queryClient.setQueryData<Todo[]>(queryKeys.todos, (todos) => todos && [...todos, todo]);
    },
  });
}

export function useUpdateTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({key, changes}: {key: string; changes: TodoChanges}) => updateTodo(key, changes),
    onSuccess: (todo) => {
      queryClient.setQueryData(queryKeys.todo(todo.key), todo);
      // A change never moves a todo in the list, which is ordered by key.
      queryClient.setQueryData<Todo[]>(queryKeys.todos, (todos) =>
        todos?.map((cached) => (cached.key === todo.key ? todo : cached))
      );
    },
  });
}

export function useDeleteTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTodo,
    onSuccess: (_, key) => {
      // Only if no page shows it: the detail page deleting its own todo would fetch it again and
      // get a 404 before it navigates away. There the query goes with the page, after gcTime.
      queryClient.removeQueries({queryKey: queryKeys.todo(key), type: 'inactive'});
      queryClient.setQueryData<Todo[]>(queryKeys.todos, (todos) =>
        todos?.filter((cached) => cached.key !== key)
      );
    },
  });
}
