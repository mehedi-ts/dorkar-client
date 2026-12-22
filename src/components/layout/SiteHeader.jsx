"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navigation/Navbar";
import { Button } from "@/components/common/Button";
import { Dropdown } from "@/components/common/Dropdown";
import { ROLE_HOME_ROUTES, ROUTES } from "@/constants/routes";
import { ROLE_LABELS, ROLES } from "@/constants/roles";
import { useMockAuth } from "@/providers/MockAuthProvider";

const NAV_LINKS = [
  { label: "Services", href: ROUTES.SERVICES },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Providers", href: "/#providers" },
];

const AUTH_NAV_LINKS = [
  { label: "Home", href: ROUTES.HOME },
  { label: "Services", href: ROUTES.SERVICES },
];

export function SiteHeader({ mode = "default" }) {
  const router = useRouter();
  const { user, role, isAuthenticated, isMockEnabled, switchRole, logout } =
    useMockAuth();

  const isAuthPage = mode === "auth";

  const actions =
    !isAuthPage && isAuthenticated && user ? (
    <div className="flex items-center gap-2.5">
      <Link href={ROLE_HOME_ROUTES[role] || ROUTES.CUSTOMER.DASHBOARD}>
        <Button variant="outline" size="sm">
          {ROLE_LABELS[role]} Dashboard
        </Button>
      </Link>
      {isMockEnabled && (
        <Dropdown
          triggerLabel={`${user.name.split(" ")[0]} (Preview)`}
          items={[
            {
              id: "role-customer",
              label: "Preview: Customer",
              onSelect: () => switchRole(ROLES.CUSTOMER),
            },
            {
              id: "role-provider",
              label: "Preview: Provider",
              onSelect: () => switchRole(ROLES.PROVIDER),
            },
            {
              id: "role-admin",
              label: "Preview: Admin",
              onSelect: () => switchRole(ROLES.ADMIN),
            },
            {
              id: "logout",
              label: "Sign out (Mock)",
              onSelect: () => logout(),
            },
          ]}
        />
      )}
    </div>
  ) : (
    <div className="flex items-center gap-2.5">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push(ROUTES.LOGIN)}
      >
        Log in
      </Button>
      <Button
        variant="primary"
        size="sm"
        onClick={() => router.push(ROUTES.REGISTER)}
      >
        Get Started
      </Button>
    </div>
  );

  return (
    <Navbar
      links={isAuthPage ? AUTH_NAV_LINKS : NAV_LINKS}
      actions={actions}
    />
  );
}

