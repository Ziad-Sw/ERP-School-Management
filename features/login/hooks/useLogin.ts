'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/store/authStore';

import {
  getSessionRequest,
  loginRequest,
  logoutRequest,
  signupRequest,
} from '../api';

export function useLogin() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginRequest,
    onSuccess: (session) => {
      setAuth(session.user, session.token);
      queryClient.setQueryData(['auth', 'session'], session);
    },
  });
}

export function useSignup() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signupRequest,
    onSuccess: (session) => {
      setAuth(session.user, session.token);
      queryClient.setQueryData(['auth', 'session'], session);
    },
  });
}

export function useLogout() {
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutRequest,
    onSettled: () => {
      clearAuth();
      queryClient.removeQueries({ queryKey: ['auth'] });
    },
  });
}

export function useSession() {
  return useQuery({
    queryKey: ['auth', 'session'],
    queryFn: getSessionRequest,
    staleTime: 60_000,
  });
}
