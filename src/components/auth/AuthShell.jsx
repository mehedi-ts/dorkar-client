import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { ROUTES } from "@/constants/routes";

export function AuthShell({
  title,
  subtitle,
  children,
  footerPrompt,
  footerLinkLabel,
  footerLinkHref,
}) {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader mode="auth" />
      <main className="flex-1 flex items-center py-10 sm:py-14 lg:py-16">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start max-w-5xl mx-auto">
            <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-navy text-warm-white rounded-md p-8 border border-navy">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                  Dorkar Marketplace
                </p>
                <h2 className="mt-3 font-display text-2xl font-bold text-warm-white leading-snug">
                  More than booking a service. Building trust at home.
                </h2>
                <p className="mt-3 text-sm text-mist/85 leading-relaxed">
                  Book verified professionals across Dhaka with transparent BDT
                  rates, slot-verified scheduling, and protected online
                  checkout.
                </p>
              </div>

              <ul className="mt-8 pt-6 border-t border-white/10 space-y-3 text-sm text-mist/90">
                <li>Upfront BDT (৳) pricing locked at booking</li>
                <li>Server-validated provider availability slots</li>
                <li>Role-aware dashboards for customers and providers</li>
              </ul>
            </aside>

            <section className="lg:col-span-7 bg-surface border border-mist rounded-md p-6 sm:p-8 shadow-xs">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1.5 text-sm text-charcoal">{subtitle}</p>
                )}
              </div>

              <div className="mt-6">{children}</div>

              {footerPrompt && footerLinkHref && (
                <p className="mt-6 pt-5 border-t border-mist text-sm text-charcoal text-center">
                  {footerPrompt}{" "}
                  <Link
                    href={footerLinkHref}
                    className="font-medium text-teal hover:underline"
                  >
                    {footerLinkLabel}
                  </Link>
                </p>
              )}

              <p className="mt-3 text-center text-xs text-charcoal/75">
                <Link href={ROUTES.HOME} className="hover:underline">
                  ← Back to marketplace home
                </Link>
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

