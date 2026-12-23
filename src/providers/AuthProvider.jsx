"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { clearCsrfTokenCache } from "@/lib/apiClient";
import {
  changeUserPassword,
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "@/features/auth/authApi";

export const AUTH_QUERY_KEY = ["auth", "me"];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const {
    data: user = null,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        return await fetchCurrentUser();
      } catch (err) {
        if (err?.status === 401 || err?.status === 403) {
          return null;
        }
        throw err;
      }
    },
    retry: false,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const login = useCallback(
    async (credentials) => {
      const authenticatedUser = await loginUser(credentials);
      setIsLoggingOut(false);
      clearCsrfTokenCache();
      await queryClient.cancelQueries();
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      });
      queryClient.setQueryData(AUTH_QUERY_KEY, authenticatedUser);
      return authenticatedUser;
    },
    [queryClient]
  );

  const register = useCallback(async (payload) => {
    return registerUser(payload);
  }, []);

  const logout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await logoutUser();
    } catch (err) {
      setIsLoggingOut(false);
      throw err;
    }

    clearCsrfTokenCache();
    await queryClient.cancelQueries();
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== "auth",
    });
    queryClient.setQueryData(AUTH_QUERY_KEY, null);
    setTimeout(() => {
      setIsLoggingOut(false);
    }, 500);
  }, [queryClient]);

  const changePassword = useCallback(
    async (payload) => {
      const updatedUser = await changeUserPassword(payload);
      clearCsrfTokenCache();
      if (updatedUser) {
        queryClient.setQueryData(AUTH_QUERY_KEY, updatedUser);
      } else {
        await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      }
      return updatedUser;
    },
    [queryClient]
  );

  const refreshUser = useCallback(async () => {
    const result = await refetch();
    return result.data ?? null;
  }, [refetch]);

  const role = user?.role || null;
  const isAuthenticated = Boolean(user);

  const value = useMemo(
    () => ({
      user,
      role,
      isAuthenticated,
      isLoading,
      isLoggingOut,
      isError,
      error: error || null,
      login,
      register,
      logout,
      changePassword,
      refreshUser,
    }),
    [
      user,
      role,
      isAuthenticated,
      isLoading,
      isLoggingOut,
      isError,
      error,
      login,
      register,
      logout,
      changePassword,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
