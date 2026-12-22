"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/common/Button";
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

export function ProviderShell({ children }) {
  const { user } = useMockAuth();

  return (
    <DashboardShell
      requiredRole={ROLES.PROVIDER}
      roleLabel="Provider Workspace"
      workspaceTitle={user?.providerProfile?.businessName || user?.name}
      workspaceSubtitle={user?.name}
      navItems={PROVIDER_NAV_ITEMS}
      baseRoute={ROUTES.PROVIDER.DASHBOARD}
      navAriaLabel="Provider dashboard navigation"
      signInTitle="Sign in required"
      signInDescription="Please sign in with a Service Provider account to manage your services, bookings, availability, and earnings."
      roleMismatchTitle="Provider workspace only"
      roleMismatchDescription={(role) =>
        `You are currently previewing as ${role}. Switch to the Provider role to access the provider workspace.`
      }
      switchButtonLabel="Switch to Provider Preview"
      sidebarFooter={
        <Link href={ROUTES.PROVIDER.NEW_SERVICE}>
          <Button variant="secondary" size="sm" className="w-full">
            + Add New Service
          </Button>
        </Link>
      }
    >
      {children}
    </DashboardShell>
  );
}
