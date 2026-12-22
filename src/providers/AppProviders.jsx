"use client";

import { QueryProvider } from "./QueryProvider";
import { MockAuthProvider } from "./MockAuthProvider";
import { ToastProvider } from "@/components/common/Toast";

export function AppProviders({ children }) {
  return (
    <QueryProvider>
      <MockAuthProvider>
        <ToastProvider>{children}</ToastProvider>
      </MockAuthProvider>
    </QueryProvider>
  );
}
