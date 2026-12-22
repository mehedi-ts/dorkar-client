import Link from "next/link";
import { Button } from "@/components/common/Button";
import { ROUTES } from "@/constants/routes";

export function ProviderCtaSection() {
  return (
    <section className="bg-warm-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
        <div className="bg-surface border border-mist rounded-md p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              For Service Professionals
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-navy">
              Grow your home-services business on Dorkar
            </h2>
            <p className="mt-2 text-sm sm:text-base text-charcoal leading-relaxed">
              Publish your services with clear BDT rates, set your weekly
              working hours and service areas, and manage confirmed bookings and
              earnings from one dedicated dashboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href={`${ROUTES.REGISTER}?role=provider`}>
              <Button variant="secondary" size="lg">
                Register as a Provider
              </Button>
            </Link>
            <Link href={ROUTES.SERVICES}>
              <Button variant="outline" size="lg">
                Explore Marketplace
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

