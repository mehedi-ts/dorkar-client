"use client";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/providers/AuthProvider";

const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: ROUTES.ADMIN.DASHBOARD },
  { label: "Users", href: ROUTES.ADMIN.USERS },
  { label: "Services", href: ROUTES.ADMIN.SERVICES },
  { label: "Bookings", href: ROUTES.ADMIN.BOOKINGS },
  { label: "Payments", href: ROUTES.ADMIN.PAYMENTS },
  { label: "Reviews", href: ROUTES.ADMIN.REVIEWS },
  { label: "Profile", href: ROUTES.ADMIN.PROFILE },
];

export function AdminShell({ children }) {
  const { user } = useAuth();

  return (
    <DashboardShell
      requiredRole={ROLES.ADMIN}
      roleLabel="Admin Operations"
      badgeClassName="text-xs font-semibold uppercase tracking-wider text-gold bg-navy inline-block px-2 py-0.5 rounded-sm"
      workspaceTitle={user?.name}
      workspaceSubtitle={user?.email}
      navItems={ADMIN_NAV_ITEMS}
      baseRoute={ROUTES.ADMIN.DASHBOARD}
      navAriaLabel="Admin dashboard navigation"
      signInTitle="Administrator sign in required"
      signInDescription="Please sign in with an administrator account to access platform operations."
      roleMismatchTitle="Administrator access only"
      roleMismatchDescription={(role) =>
        `You are signed in as ${role}. Sign in with an Admin account to view platform operations.`
      }
    >
      {children}
    </DashboardShell>
  );
}
