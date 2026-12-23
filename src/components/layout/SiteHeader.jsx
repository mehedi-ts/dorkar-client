"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navigation/Navbar";
import { Button } from "@/components/common/Button";
import { Dropdown } from "@/components/common/Dropdown";
import { useToast } from "@/components/common/Toast";
import { ROLE_HOME_ROUTES, ROUTES } from "@/constants/routes";
import { ROLE_LABELS, ROLES } from "@/constants/roles";
import { useAuth } from "@/providers/AuthProvider";

const NAV_LINKS = [
  { label: "Services", href: ROUTES.SERVICES },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Providers", href: "/#providers" },
];

const AUTH_NAV_LINKS = [
  { label: "Home", href: ROUTES.HOME },
  { label: "Services", href: ROUTES.SERVICES },
];

const ROLE_PROFILE_ROUTES = {
  [ROLES.CUSTOMER]: ROUTES.CUSTOMER.PROFILE,
  [ROLES.PROVIDER]: ROUTES.PROVIDER.PROFILE,
  [ROLES.ADMIN]: ROUTES.ADMIN.PROFILE,
};

export function SiteHeader({ mode = "default" }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, role, isAuthenticated, isLoading, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isAuthPage = mode === "auth";

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      showToast({
        title: "Signed out",
        message: "Your session has been ended.",
        tone: "info",
      });
      router.replace(ROUTES.HOME);
    } catch (err) {
      showToast({
        title: "Sign out failed",
        message:
          err?.message ||
          "Unable to end your server session. Please try again.",
        tone: "danger",
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const actions =
    !isAuthPage && isLoading ? (
      <div
        className="h-9 w-36 bg-mist/60 rounded-md animate-pulse"
        aria-hidden="true"
      />
    ) : !isAuthPage && isAuthenticated && user ? (
      <div className="flex items-center gap-2.5">
        <Link href={ROLE_HOME_ROUTES[role] || ROUTES.CUSTOMER.DASHBOARD}>
          <Button variant="outline" size="sm">
            {ROLE_LABELS[role] || "Account"} Dashboard
          </Button>
        </Link>
        <Dropdown
          triggerLabel={user.name?.split(" ")[0] || "Account"}
          items={[
            {
              id: "dashboard",
              label: "Dashboard",
              onSelect: () =>
                router.push(ROLE_HOME_ROUTES[role] || ROUTES.HOME),
            },
            {
              id: "profile",
              label: "Profile & Security",
              onSelect: () =>
                router.push(ROLE_PROFILE_ROUTES[role] || ROUTES.HOME),
            },
            {
              id: "logout",
              label: isLoggingOut ? "Signing out..." : "Sign out",
              onSelect: handleLogout,
            },
          ]}
        />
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

