import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {getCurrentUser, login, logout, register} from './auth';
import {setSignedInUser, queryKeys} from './queryClient';
import {createTodo, deleteTodo, getTodo, listTodos, updateTodo, type TodoChanges} from './todos';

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
      return queryClient.invalidateQueries({queryKey: queryKeys.todos, exact: true});
    },
  });
}

export function useUpdateTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({key, changes}: {key: string; changes: TodoChanges}) => updateTodo(key, changes),
    onSuccess: (todo) => {
      queryClient.setQueryData(queryKeys.todo(todo.key), todo);
      return queryClient.invalidateQueries({queryKey: queryKeys.todos, exact: true});
    },
  });
}

export function useDeleteTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTodo,
    onSuccess: (_, key) => {
      queryClient.removeQueries({queryKey: queryKeys.todo(key)});
      return queryClient.invalidateQueries({queryKey: queryKeys.todos, exact: true});
    },
  });
}
