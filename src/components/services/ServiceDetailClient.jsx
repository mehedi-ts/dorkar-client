"use client";

import Link from "next/link";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components";
import { ProviderCard } from "@/components/services/ProviderCard";
import { BookingPanel } from "@/components/booking/BookingPanel";
import { ROUTES } from "@/constants/routes";
import {
  usePublicServiceDetailQuery,
  useServiceReviewsQuery,
} from "@/features/services/useServiceQueries";
import { formatAppointmentDate } from "@/utils/formatDate";

export function ServiceDetailClient({ serviceId }) {
  const {
    data: service,
    isLoading,
    isError,
    error,
    refetch,
  } = usePublicServiceDetailQuery(serviceId);

  const { data: reviewsData, isLoading: isReviewsLoading } =
    useServiceReviewsQuery(serviceId, { limit: 10 }, { enabled: Boolean(service) });

  if (isLoading) {
    return (
      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        aria-busy="true"
        aria-label="Loading service details"
      >
        <Skeleton className="lg:col-span-7 h-96 w-full rounded-md" />
        <Skeleton className="lg:col-span-5 h-96 w-full rounded-md" />
      </div>
    );
  }

  if (isError && error?.status !== 404 && error?.status !== 400) {
    return (
      <ErrorState
        title="Unable to load service"
        description={
          error?.message || "We could not load this service right now."
        }
        onRetry={refetch}
      />
    );
  }

  if (!service) {
    return (
      <EmptyState
        title="Service not found"
        description="This service is unavailable or has been deactivated."
        action={
          <Link href={ROUTES.SERVICES}>
            <Button variant="primary" size="sm">
              Browse Services
            </Button>
          </Link>
        }
      />
    );
  }

  const provider = service.provider || null;
  const serviceReviews = reviewsData?.items ?? [];

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={ROUTES.SERVICES}
          className="text-sm font-medium text-teal hover:underline"
        >
          ← Back to Services
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-surface border border-mist rounded-md overflow-hidden">
            <div className="aspect-[16/10] bg-mist/40">
              {service.images?.[0]?.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={service.images[0].url}
                  alt={service.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm text-charcoal">
                  No image available
                </div>
              )}
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral">{service.category}</Badge>
                <Badge variant="teal">{service.duration} min</Badge>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy">
                {service.title}
              </h1>

              <p className="text-sm sm:text-base text-charcoal leading-relaxed">
                {service.description}
              </p>

              <div className="pt-4 border-t border-mist">
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                  Covered Service Areas
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {service.serviceAreas?.map((area) => (
                    <Badge key={area} variant="neutral">
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {provider && (
            <section className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-navy">
                Service Provider
              </h2>
              <ProviderCard provider={provider} />
            </section>
          )}

          <section className="bg-surface border border-mist rounded-md p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-navy">
              Customer Reviews ({serviceReviews.length})
            </h2>
            {isReviewsLoading ? (
              <Skeleton className="h-24 w-full rounded-md" />
            ) : serviceReviews.length === 0 ? (
              <p className="text-sm text-charcoal">
                No reviews submitted for this service yet.
              </p>
            ) : (
              <div className="divide-y divide-mist">
                {serviceReviews.map((review) => (
                  <div key={review._id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-navy">
                        {review.customer?.name ||
                          review.customerName ||
                          "Verified Customer"}
                      </span>
                      <span className="text-xs text-charcoal">
                        {formatAppointmentDate(review.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-gold">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(Math.max(0, 5 - review.rating))}
                    </p>
                    <p className="mt-1.5 text-sm text-charcoal">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-5">
          <BookingPanel service={service} />
        </div>
      </div>
    </div>
  );
}

