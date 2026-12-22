"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { ROUTES } from "@/constants/routes";
import { useMockAuth } from "@/providers/MockAuthProvider";

function DashboardNavLinks({ navItems, baseRoute, ariaLabel }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label={ariaLabel}
      className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
    >
      {navItems.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== baseRoute && pathname?.startsWith(`${item.href}/`));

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

/**
 * Shared role-aware dashboard shell used by Customer, Provider, and Admin workspaces.
 */
export function DashboardShell({
  requiredRole,
  roleLabel,
  workspaceTitle,
  workspaceSubtitle,
  badgeClassName = "text-xs font-semibold uppercase tracking-wider text-teal",
  navItems = [],
  baseRoute,
  navAriaLabel,
  signInTitle,
  signInDescription,
  roleMismatchTitle,
  roleMismatchDescription,
  switchButtonLabel,
  sidebarFooter = null,
  children,
}) {
  const { role, isAuthenticated, isMockEnabled, switchRole } = useMockAuth();
  const hasAccess = isAuthenticated && role === requiredRole;

  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {!isAuthenticated ? (
          <EmptyState
            title={signInTitle}
            description={signInDescription}
            action={
              <Link href={ROUTES.LOGIN}>
                <Button variant="primary">Go to Login</Button>
              </Link>
            }
          />
        ) : !hasAccess ? (
          <EmptyState
            title={roleMismatchTitle}
            description={roleMismatchDescription(role)}
            action={
              isMockEnabled ? (
                <Button
                  variant="primary"
                  onClick={() => switchRole(requiredRole)}
                >
                  {switchButtonLabel}
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <aside className="lg:col-span-3 bg-surface border border-mist rounded-md p-4 lg:sticky lg:top-24">
              <div className="pb-3.5 mb-3.5 border-b border-mist">
                <p className={badgeClassName}>{roleLabel}</p>
                <p className="mt-1.5 font-display text-base font-semibold text-navy truncate">
                  {workspaceTitle}
                </p>
                <p className="text-xs text-charcoal truncate">
                  {workspaceSubtitle}
                </p>
              </div>

              <Suspense
                fallback={
                  <div className="h-36 bg-mist/40 rounded-md animate-pulse" />
                }
              >
                <DashboardNavLinks
                  navItems={navItems}
                  baseRoute={baseRoute}
                  ariaLabel={navAriaLabel}
                />
              </Suspense>

              {sidebarFooter && (
                <div className="hidden lg:block mt-5 pt-4 border-t border-mist">
                  {sidebarFooter}
                </div>
              )}
            </aside>

            <main className="lg:col-span-9 min-w-0">{children}</main>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

