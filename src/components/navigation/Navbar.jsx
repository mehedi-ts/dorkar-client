"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Navbar({
  links = [{ label: "Services", href: ROUTES.SERVICES }],
  actions = null,
  mobileActions = null,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerId = useId();
  const drawerRef = useRef(null);
  const toggleBtnRef = useRef(null);

  const closeMenu = () => setMobileOpen(false);

  useEffect(() => {
    if (!mobileOpen) return;

    const returnFocusEl = toggleBtnRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = requestAnimationFrame(() => {
      const drawerEl = drawerRef.current;
      if (!drawerEl) return;
      const focusables = drawerEl.querySelectorAll(FOCUSABLE_SELECTOR);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        drawerEl.focus();
      }
    });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) {
          event.preventDefault();
          drawerRef.current.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      returnFocusEl?.focus();
    };
  }, [mobileOpen]);

  const renderedMobileActions =
    typeof mobileActions === "function"
      ? mobileActions({ closeMenu })
      : mobileActions ?? actions;

  return (
    <header className="sticky top-0 z-30 bg-surface/95 border-b border-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-6">
        <Link
          href={ROUTES.HOME}
          className="font-display text-xl font-bold tracking-tight text-navy shrink-0"
        >
          Dorkar<span className="text-gold">.</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-charcoal hover:text-navy transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">{actions}</div>

        <button
          ref={toggleBtnRef}
          type="button"
          aria-expanded={mobileOpen}
          aria-controls={drawerId}
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 text-navy border border-mist rounded-md bg-surface hover:bg-warm-white transition-all duration-150 active:scale-[0.96] cursor-pointer"
        >
          {mobileOpen ? (
            <svg
              className="w-5 h-5"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 5l10 10M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex justify-end bg-navy/45 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeMenu();
          }}
        >
          <div
            ref={drawerRef}
            id={drawerId}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            tabIndex={-1}
            className="w-full max-w-[320px] h-full bg-surface border-l border-mist shadow-md flex flex-col outline-none animate-drawer-in"
          >
            <div className="h-14 px-4 border-b border-mist flex items-center justify-between shrink-0">
              <Link
                href={ROUTES.HOME}
                onClick={closeMenu}
                className="font-display text-xl font-bold tracking-tight text-navy"
              >
                Dorkar<span className="text-gold">.</span>
              </Link>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-10 h-10 text-charcoal hover:text-navy border border-mist rounded-md cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 5l10 10M15 5L5 15"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              <div>
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-charcoal/75">
                  Explore
                </p>
                <nav
                  aria-label="Mobile navigation links"
                  className="mt-2 flex flex-col gap-1"
                >
                  {links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={closeMenu}
                      className="min-h-[44px] px-3 rounded-md flex items-center justify-between text-sm font-medium text-navy hover:bg-warm-white transition-colors"
                    >
                      <span>{link.label}</span>
                      <span className="text-charcoal/60" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  ))}
                </nav>
              </div>

              {renderedMobileActions && (
                <div className="pt-4 border-t border-mist">
                  {renderedMobileActions}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
