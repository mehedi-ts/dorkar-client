import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { ProviderCard } from "@/components/services/ProviderCard";
import { BookingPanel } from "@/components/booking/BookingPanel";
import { ROUTES } from "@/constants/routes";
import { SERVICE_STATUS } from "@/constants/statuses";
import { mockReviews, mockServices, mockUsers } from "@/mocks";
import { formatAppointmentDate } from "@/utils/formatDate";

async function ServiceDetailContent({ params }) {
  const { serviceId } = await params;
  const service = mockServices.find(
    (s) => s._id === serviceId && s.status === SERVICE_STATUS.ACTIVE
  );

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

  const provider = mockUsers.find((u) => u._id === service.providerId);
  const serviceReviews = mockReviews.filter((r) => r.serviceId === service._id);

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
            {serviceReviews.length === 0 ? (
              <p className="text-sm text-charcoal">
                No reviews submitted for this service yet.
              </p>
            ) : (
              <div className="divide-y divide-mist">
                {serviceReviews.map((review) => (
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

export default function ServiceDetailPage({ params }) {
  return (
    <div className="min-h-screen flex flex-col bg-warm-white">
      <SiteHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <Skeleton className="lg:col-span-7 h-96" />
              <Skeleton className="lg:col-span-5 h-96" />
            </div>
          }
        >
          <ServiceDetailContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

