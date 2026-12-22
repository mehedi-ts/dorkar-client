import Link from "next/link";
import { ROUTES } from "@/constants/routes";

export function Footer() {
  return (
    <footer className="bg-navy text-warm-white border-t border-navy">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          <div className="md:col-span-5">
            <Link
              href={ROUTES.HOME}
              className="font-display text-xl font-bold tracking-tight text-warm-white"
            >
              Dorkar<span className="text-gold">.</span>
            </Link>
            <p className="mt-3 text-sm text-mist/85 max-w-sm leading-relaxed">
              More than booking a service. Building trust at home. Connecting
              households in Bangladesh with vetted, dependable professionals.
            </p>
            <p className="mt-4 text-xs text-mist/65">
              Serving Dhaka and expanding across Bangladesh · Currency: BDT (৳)
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">
              Marketplace
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-mist/85">
              <li>
                <Link href={ROUTES.SERVICES} className="hover:text-white">
                  Browse Services
                </Link>
              </li>
              <li>
                <Link href="/#categories" className="hover:text-white">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-white">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#providers" className="hover:text-white">
                  Featured Providers
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-mist/85">
              <li>
                <Link href={ROUTES.LOGIN} className="hover:text-white">
                  Log in
                </Link>
              </li>
              <li>
                <Link href={ROUTES.REGISTER} className="hover:text-white">
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href={`${ROUTES.REGISTER}?role=provider`}
                  className="hover:text-white"
                >
                  Become a Provider
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">
              Trust &amp; Support
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-mist/85">
              <li>
                <Link href="/#trust" className="hover:text-white">
                  Safety &amp; Price Protection
                </Link>
              </li>
              <li>
                <Link href="/#testimonials" className="hover:text-white">
                  Customer Feedback
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-mist/65">
          <p>© 2026 Dorkar. All rights reserved.</p>
          <p>Home Services Marketplace · Bangladesh</p>
        </div>
      </div>
    </footer>
  );
}
