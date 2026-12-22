import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { ServiceCard } from "@/components/services/ServiceCard";
import { ROLES } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import { SERVICE_STATUS, USER_STATUS } from "@/constants/statuses";
import { mockReviews, mockServices, mockUsers } from "@/mocks";
import { formatAppointmentDate } from "@/utils/formatDate";

async function ProviderProfileContent({ params }) {
  const { providerId } = await params;
  const provider = mockUsers.find(
    (u) =>
      u._id === providerId &&
      u.role === ROLES.PROVIDER &&
      u.status === USER_STATUS.ACTIVE
  );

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
  const providerServices = mockServices.filter(
    (s) => s.providerId === provider._id && s.status === SERVICE_STATUS.ACTIVE
  );
  const providerReviews = mockReviews.filter(
    (r) => r.providerId === provider._id
  );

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
            {provider.name.slice(0, 2).toUpperCase()}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-navy">
              {profile.businessName || provider.name}
            </h1>
            <Badge variant="teal">Verified Provider</Badge>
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
        {providerServices.length === 0 ? (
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
          Customer Reviews ({providerReviews.length})
        </h2>
        {providerReviews.length === 0 ? (
          <p className="text-sm text-charcoal">No reviews yet.</p>
        ) : (
          <div className="divide-y divide-mist">
            {providerReviews.map((review) => (
              <div key={review._id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-navy">
                    {review.customerName || "Verified Customer"}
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

export default function PublicProviderProfilePage({ params }) {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense
          fallback={
            <div className="space-y-6">
              <Skeleton className="h-44 w-full" />
              <Skeleton className="h-72 w-full" />
            </div>
          }
        >
          <ProviderProfileContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

