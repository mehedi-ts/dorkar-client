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

const PROVIDER_NAV_ITEMS = [
  { label: "Dashboard", href: ROUTES.PROVIDER.DASHBOARD },
  { label: "My Services", href: ROUTES.PROVIDER.SERVICES },
  { label: "Bookings", href: ROUTES.PROVIDER.BOOKINGS },
  { label: "Availability", href: ROUTES.PROVIDER.AVAILABILITY },
  { label: "Earnings", href: ROUTES.PROVIDER.EARNINGS },
  { label: "Profile", href: ROUTES.PROVIDER.PROFILE },
];

function ProviderNavLinks() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Provider dashboard navigation"
      className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
    >
      {PROVIDER_NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== ROUTES.PROVIDER.DASHBOARD &&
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

export function ProviderShell({ children }) {
  const { user, role, isAuthenticated, isMockEnabled, switchRole } =
    useMockAuth();

  const isProvider = isAuthenticated && role === ROLES.PROVIDER;

  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {!isAuthenticated ? (
          <EmptyState
            title="Sign in required"
            description="Please sign in with a Service Provider account to manage your services, bookings, availability, and earnings."
            action={
              <Link href={ROUTES.LOGIN}>
                <Button variant="primary">Go to Login</Button>
              </Link>
            }
          />
        ) : !isProvider ? (
          <EmptyState
            title="Provider workspace only"
            description={`You are currently previewing as ${role}. Switch to the Provider role to access the provider workspace.`}
            action={
              isMockEnabled ? (
                <Button
                  variant="primary"
                  onClick={() => switchRole(ROLES.PROVIDER)}
                >
                  Switch to Provider Preview
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <aside className="lg:col-span-3 bg-surface border border-mist rounded-md p-4 lg:sticky lg:top-24">
              <div className="pb-3.5 mb-3.5 border-b border-mist">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal">
                  Provider Workspace
                </p>
                <p className="mt-1 font-display text-base font-semibold text-navy truncate">
                  {user?.providerProfile?.businessName || user?.name}
                </p>
                <p className="text-xs text-charcoal truncate">{user?.name}</p>
              </div>

              <Suspense
                fallback={
                  <div className="h-44 bg-mist/40 rounded-md animate-pulse" />
                }
              >
                <ProviderNavLinks />
              </Suspense>

              <div className="hidden lg:block mt-5 pt-4 border-t border-mist">
                <Link href={ROUTES.PROVIDER.NEW_SERVICE}>
                  <Button variant="secondary" size="sm" className="w-full">
                    + Add New Service
                  </Button>
                </Link>
              </div>
            </aside>

            <main className="lg:col-span-9 min-w-0">{children}</main>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

