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

  const handleLogout = async (onDone) => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      onDone?.();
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
              onSelect: () => handleLogout(),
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

  const renderMobileActions = ({ closeMenu }) => {
    if (!isAuthPage && isLoading) {
      return (
        <div
          className="h-11 w-full bg-mist/60 rounded-md animate-pulse"
          aria-hidden="true"
        />
      );
    }

    if (!isAuthPage && isAuthenticated && user) {
      const dashboardHref = ROLE_HOME_ROUTES[role] || ROUTES.CUSTOMER.DASHBOARD;
      const profileHref = ROLE_PROFILE_ROUTES[role] || ROUTES.HOME;

      return (
        <div className="space-y-4">
          <div className="px-3 py-2.5 rounded-md bg-warm-white border border-mist">
            <p className="text-sm font-semibold text-navy truncate">
              {user.name}
            </p>
            <p className="text-xs text-charcoal truncate">{user.email}</p>
            <span className="mt-1.5 inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-medium bg-surface text-teal border border-mist">
              {ROLE_LABELS[role] || "Account"}
            </span>
          </div>

          <div>
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-charcoal/75">
              Account
            </p>
            <nav aria-label="Account navigation" className="mt-2 flex flex-col gap-1">
              <Link
                href={dashboardHref}
                onClick={closeMenu}
                className="min-h-[44px] px-3 rounded-md flex items-center justify-between text-sm font-medium text-navy hover:bg-warm-white transition-colors"
              >
                <span>{ROLE_LABELS[role] || "Account"} Dashboard</span>
                <span className="text-charcoal/60" aria-hidden="true">
                  →
                </span>
              </Link>
              <Link
                href={profileHref}
                onClick={closeMenu}
                className="min-h-[44px] px-3 rounded-md flex items-center justify-between text-sm font-medium text-navy hover:bg-warm-white transition-colors"
              >
                <span>Profile &amp; Security</span>
                <span className="text-charcoal/60" aria-hidden="true">
                  →
                </span>
              </Link>
            </nav>
          </div>

          <Button
            variant="outline"
            className="w-full min-h-[44px]"
            disabled={isLoggingOut}
            onClick={() => handleLogout(closeMenu)}
          >
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-2.5">
        <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-charcoal/75">
          Account
        </p>
        <Button
          variant="outline"
          className="w-full min-h-[44px]"
          onClick={() => {
            closeMenu();
            router.push(ROUTES.LOGIN);
          }}
        >
          Log in
        </Button>
        <Button
          variant="primary"
          className="w-full min-h-[44px]"
          onClick={() => {
            closeMenu();
            router.push(ROUTES.REGISTER);
          }}
        >
          Get Started
        </Button>
      </div>
    );
  };

  return (
    <Navbar
      links={isAuthPage ? AUTH_NAV_LINKS : NAV_LINKS}
      actions={actions}
      mobileActions={renderMobileActions}
    />
  );
}
