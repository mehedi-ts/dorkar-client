"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

export function Navbar({
  links = [
    { label: "Services", href: ROUTES.SERVICES },
  ],
  actions = null,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-30 bg-surface/95 border-b border-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <Link
          href={ROUTES.HOME}
          className="font-display text-xl font-bold tracking-tight text-navy"
        >
          Dorkar<span className="text-gold">.</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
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
          type="button"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 text-navy border border-mist rounded-md cursor-pointer"
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-mist bg-surface px-4 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-medium text-navy"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {actions && <div className="pt-3 border-t border-mist flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
    </header>
  );
}

