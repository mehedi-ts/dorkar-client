"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useMockAuth } from "@/providers/MockAuthProvider";

const CUSTOMER_NAV_ITEMS = [
  { label: "Dashboard", href: ROUTES.CUSTOMER.DASHBOARD },
  { label: "My Bookings", href: ROUTES.CUSTOMER.BOOKINGS },
  { label: "Favourites", href: ROUTES.CUSTOMER.FAVOURITES },
  { label: "Profile", href: ROUTES.CUSTOMER.PROFILE },
];

export function CustomerShell({ children }) {
  const { user } = useMockAuth();

  return (
    <DashboardShell
      requiredRole={ROLES.CUSTOMER}
      roleLabel="Customer Account"
      workspaceTitle={user?.name}
      workspaceSubtitle={user?.email}
      navItems={CUSTOMER_NAV_ITEMS}
      baseRoute={ROUTES.CUSTOMER.DASHBOARD}
      navAriaLabel="Customer dashboard navigation"
      signInTitle="Sign in required"
      signInDescription="Please sign in as a customer to view your dashboard, bookings, favourites, and profile."
      roleMismatchTitle="Customer access only"
      roleMismatchDescription={(role) =>
        `You are currently previewing as ${role}. Switch to the Customer role to view customer pages.`
      }
      switchButtonLabel="Switch to Customer Preview"
      sidebarFooter={
        <Link href={ROUTES.SERVICES}>
          <Button variant="outline" size="sm" className="w-full">
            Browse Services
          </Button>
        </Link>
      }
    >
      {children}
    </DashboardShell>
  );
}
