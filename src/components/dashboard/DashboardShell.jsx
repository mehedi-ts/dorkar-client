"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { ROLE_HOME_ROUTES, ROUTES } from "@/constants/routes";
import { useAuth } from "@/providers/AuthProvider";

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
function DashboardShellContent({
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
  sidebarFooter = null,
  children,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { role, isAuthenticated, isLoading, isLoggingOut } = useAuth();
  const hasAccess = isAuthenticated && role === requiredRole;
  const loginHref =
    pathname && pathname.startsWith("/") && !pathname.startsWith("//")
      ? `${ROUTES.LOGIN}?redirect=${encodeURIComponent(pathname)}`
      : ROUTES.LOGIN;

  useEffect(() => {
    if (
      !isLoading &&
      !isAuthenticated &&
      !isLoggingOut &&
      pathname !== ROUTES.LOGIN
    ) {
      router.replace(loginHref);
    }
  }, [isLoading, isAuthenticated, isLoggingOut, pathname, loginHref, router]);

  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {isLoading ? (
          <div
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
            aria-busy="true"
            aria-label="Restoring session"
          >
            <Skeleton className="lg:col-span-3 h-72 w-full rounded-md" />
            <Skeleton className="lg:col-span-9 h-96 w-full rounded-md" />
          </div>
        ) : !isAuthenticated ? (
          <EmptyState
            title={signInTitle}
            description={signInDescription}
            action={
              <Link href={loginHref}>
                <Button variant="primary">Go to Login</Button>
              </Link>
            }
          />
        ) : !hasAccess ? (
          <EmptyState
            title={roleMismatchTitle}
            description={roleMismatchDescription(role)}
            action={
              <Link href={ROLE_HOME_ROUTES[role] || ROUTES.HOME}>
                <Button variant="primary">Go to My Dashboard</Button>
              </Link>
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

export function DashboardShell(props) {
  return (
    <Suspense
      fallback={<div className="min-h-screen flex flex-col bg-warm-white" />}
    >
      <DashboardShellContent {...props} />
    </Suspense>
  );
}

