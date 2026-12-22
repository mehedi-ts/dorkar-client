"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { env } from "@/config/env";
import { ROLES } from "@/constants/roles";
import { mockUsers } from "@/mocks/users.mock";

const MockAuthContext = createContext(null);

/**
 * Frontend-first mock authentication provider (Phases 2-4).
 * Strictly disabled in production builds (env.enableMockAuth === false).
 * Replaced in Phase 11 with /api/v1/auth/me integration.
 */
export function MockAuthProvider({ children }) {
  const [activeRole, setActiveRole] = useState(ROLES.CUSTOMER);
  const [isAuthenticated, setIsAuthenticated] = useState(env.enableMockAuth);

  const user = useMemo(() => {
    if (!env.enableMockAuth || !isAuthenticated) return null;
    return mockUsers.find((u) => u.role === activeRole) || null;
  }, [activeRole, isAuthenticated]);

  const switchRole = (role) => {
    if (!env.enableMockAuth) return;
    setActiveRole(role);
    setIsAuthenticated(true);
  };

  const mockLogout = () => {
    setIsAuthenticated(false);
  };

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      isAuthenticated: env.enableMockAuth && isAuthenticated,
      isMockEnabled: env.enableMockAuth,
      isLoading: false,
      switchRole,
      logout: mockLogout,
    }),
    [user, isAuthenticated]
  );

  return (
    <MockAuthContext.Provider value={value}>
      {children}
    </MockAuthContext.Provider>
  );
}

export function useMockAuth() {
  const context = useContext(MockAuthContext);
  if (!context) {
    throw new Error("useMockAuth must be used within a MockAuthProvider");
  }
  return context;
}

