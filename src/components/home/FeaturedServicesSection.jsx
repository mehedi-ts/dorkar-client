import Link from "next/link";
import { ServiceCard } from "@/components/services/ServiceCard";
import { EmptyState } from "@/components/common/EmptyState";
import { ROUTES } from "@/constants/routes";

export function FeaturedServicesSection({ services = [] }) {
  return (
    <section className="bg-warm-white border-b border-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              Transparent Rates
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-navy">
              Featured services
            </h2>
          </div>
          <Link
            href={ROUTES.SERVICES}
            className="text-sm font-medium text-teal hover:underline"
          >
            Browse full catalog →
          </Link>
        </div>

        {services.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No featured services available"
              description="Active service listings will appear here once providers publish their services."
            />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

