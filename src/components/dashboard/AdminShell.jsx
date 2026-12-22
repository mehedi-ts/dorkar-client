"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useMockAuth } from "@/providers/MockAuthProvider";

const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: ROUTES.ADMIN.DASHBOARD },
  { label: "Users", href: ROUTES.ADMIN.USERS },
  { label: "Services", href: ROUTES.ADMIN.SERVICES },
  { label: "Bookings", href: ROUTES.ADMIN.BOOKINGS },
  { label: "Payments", href: ROUTES.ADMIN.PAYMENTS },
  { label: "Profile", href: ROUTES.ADMIN.PROFILE },
];

function AdminNavLinks() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin dashboard navigation"
      className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
    >
      {ADMIN_NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== ROUTES.ADMIN.DASHBOARD &&
            pathname?.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`whitespace-nowrap px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              isActive
                ? "bg-navy text-white"
                : "text-charcoal hover:bg-warm-white hover:text-navy"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }) {
  const { user, role, isAuthenticated, isMockEnabled, switchRole } =
    useMockAuth();

  const isAdmin = isAuthenticated && role === ROLES.ADMIN;

  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {!isAuthenticated ? (
          <EmptyState
            title="Administrator sign in required"
            description="Please sign in with an administrator account to access platform operations."
            action={
              <Link href={ROUTES.LOGIN}>
                <Button variant="primary">Go to Login</Button>
              </Link>
            }
          />
        ) : !isAdmin ? (
          <EmptyState
            title="Administrator access only"
            description={`You are currently previewing as ${role}. Switch to the Admin role to view platform operations.`}
            action={
              isMockEnabled ? (
                <Button
                  variant="primary"
                  onClick={() => switchRole(ROLES.ADMIN)}
                >
                  Switch to Admin Preview
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <aside className="lg:col-span-3 bg-surface border border-mist rounded-md p-4 lg:sticky lg:top-24">
              <div className="pb-3.5 mb-3.5 border-b border-mist">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold bg-navy inline-block px-2 py-0.5 rounded-sm">
                  Admin Operations
                </p>
                <p className="mt-2 font-display text-base font-semibold text-navy truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-charcoal truncate">{user?.email}</p>
              </div>

              <Suspense
                fallback={
                  <div className="h-44 bg-mist/40 rounded-md animate-pulse" />
                }
              >
                <AdminNavLinks />
              </Suspense>
            </aside>

            <main className="lg:col-span-9 min-w-0">{children}</main>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

