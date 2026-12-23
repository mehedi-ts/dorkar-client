"use client";

import Link from "next/link";
import { ServiceCard } from "@/components/services/ServiceCard";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { ROUTES } from "@/constants/routes";
import { SERVICE_STATUS } from "@/constants/statuses";
import { usePublicServicesQuery } from "@/features/services/useServiceQueries";

const SKELETON_ITEMS = [0, 1, 2, 3];

export function FeaturedServicesSection() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = usePublicServicesQuery({
    page: 1,
    limit: 4,
    sortBy: "newest",
  });

  const services = (data?.items || []).filter((service) =>
    service?.status ? service.status === SERVICE_STATUS.ACTIVE : true
  );

  return (
    <section
      aria-labelledby="featured-services-heading"
      className="bg-warm-white border-b border-mist"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              Transparent Rates
            </p>
            <h2
              id="featured-services-heading"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-navy"
            >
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

        {isLoading ? (
          <div
            aria-label="Loading featured services"
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {SKELETON_ITEMS.map((item) => (
              <div
                key={item}
                className="bg-surface border border-mist rounded-md overflow-hidden flex flex-col"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <div className="pt-3 border-t border-mist flex items-center justify-between">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="mt-8">
            <ErrorState
              title="Unable to load featured services"
              message={
                error?.message ||
                "Something went wrong while loading featured services."
              }
              onRetry={() => refetch()}
            />
          </div>
        ) : services.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No featured services available right now."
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
