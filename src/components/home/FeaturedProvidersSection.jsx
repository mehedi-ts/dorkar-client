import { ProviderCard } from "@/components/services/ProviderCard";
import { EmptyState } from "@/components/common/EmptyState";

export function FeaturedProvidersSection({ providers = [] }) {
  return (
    <section id="providers" className="bg-warm-white border-b border-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal">
            Trusted Professionals
          </p>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-navy">
            Featured service providers
          </h2>
          <p className="mt-2 text-sm sm:text-base text-charcoal">
            Experienced technicians and service teams with clearly defined
            service areas and availability.
          </p>
        </div>

        {providers.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No featured providers yet"
              description="Verified service providers will appear here as they complete onboarding."
            />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {providers.map((provider) => (
              <ProviderCard key={provider._id} provider={provider} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

