"use client";

import Link from "next/link";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  ServiceCard,
  Skeleton,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import {
  useProviderReviewsQuery,
  usePublicProviderProfileQuery,
  usePublicServicesQuery,
} from "@/features/services/useServiceQueries";
import { formatAppointmentDate } from "@/utils/formatDate";

export function ProviderProfileClient({ providerId }) {
  const {
    data: provider,
    isLoading,
    isError,
    error,
    refetch,
  } = usePublicProviderProfileQuery(providerId);

  const { data: servicesData, isLoading: isServicesLoading } =
    usePublicServicesQuery(
      { providerId, limit: 12 },
      { enabled: Boolean(provider) }
    );

  const { data: reviewsData, isLoading: isReviewsLoading } =
    useProviderReviewsQuery(
      providerId,
      { limit: 10 },
      { enabled: Boolean(provider) }
    );

  if (isLoading) {
    return (
      <div
        className="space-y-6"
        aria-busy="true"
        aria-label="Loading provider profile"
      >
        <Skeleton className="h-44 w-full rounded-md" />
        <Skeleton className="h-72 w-full rounded-md" />
      </div>
    );
  }

  if (isError && error?.status !== 404 && error?.status !== 400) {
    return (
      <ErrorState
        title="Unable to load provider profile"
        description={
          error?.message || "We could not load this provider right now."
        }
        onRetry={refetch}
      />
    );
  }

  if (!provider) {
    return (
      <EmptyState
        title="Provider not found"
        description="This provider profile is unavailable."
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

  const profile = provider.providerProfile || {};
  const providerServices = servicesData?.items ?? [];
  const providerReviews = reviewsData?.items ?? [];
  const ratingSummary = reviewsData?.ratingSummary ?? {
    averageRating: profile.averageRating ?? 0,
    totalReviews: profile.totalReviews ?? 0,
  };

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

      <section className="bg-surface border border-mist rounded-md p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-6">
        {provider.image?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={provider.image.url}
            alt={provider.name}
            className="h-20 w-20 rounded-full object-cover border border-mist shrink-0"
          />
        ) : (
          <div className="h-20 w-20 rounded-full bg-navy text-warm-white flex items-center justify-center text-xl font-semibold shrink-0">
            {(provider.name || "P").slice(0, 2).toUpperCase()}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy">
              {profile.businessName || provider.name}
            </h1>
            <Badge variant="teal">Verified Provider</Badge>
            {ratingSummary.totalReviews > 0 && (
              <Badge variant="neutral">
                ★ {Number(ratingSummary.averageRating || 0).toFixed(1)} (
                {ratingSummary.totalReviews})
              </Badge>
            )}
          </div>
          <p className="text-sm text-charcoal">
            {provider.name}
            {profile.experienceYears
              ? ` · ${profile.experienceYears} years experience`
              : ""}
          </p>
          {profile.bio && (
            <p className="text-sm text-charcoal max-w-2xl leading-relaxed">
              {profile.bio}
            </p>
          )}
          {Array.isArray(profile.serviceAreas) &&
            profile.serviceAreas.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {profile.serviceAreas.map((area) => (
                  <Badge key={area} variant="neutral">
                    {area}
                  </Badge>
                ))}
              </div>
            )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-navy">
          Active Services ({providerServices.length})
        </h2>
        {isServicesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <Skeleton className="h-72 w-full rounded-md" />
            <Skeleton className="h-72 w-full rounded-md" />
            <Skeleton className="h-72 w-full rounded-md" />
          </div>
        ) : providerServices.length === 0 ? (
          <EmptyState
            title="No active services"
            description="This provider has no active listings right now."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {providerServices.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-surface border border-mist rounded-md p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-navy">
          Customer Reviews ({ratingSummary.totalReviews || providerReviews.length})
        </h2>
        {isReviewsLoading ? (
          <Skeleton className="h-24 w-full rounded-md" />
        ) : providerReviews.length === 0 ? (
          <p className="text-sm text-charcoal">No reviews yet.</p>
        ) : (
          <div className="divide-y divide-mist">
            {providerReviews.map((review) => (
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
                <p className="mt-1.5 text-sm text-charcoal">{review.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

