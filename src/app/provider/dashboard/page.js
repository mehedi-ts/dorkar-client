"use client";

import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
  StatCard,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { useProviderDashboardQuery } from "@/features/dashboards/useDashboardQueries";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";

function ProviderDashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-md" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Skeleton className="lg:col-span-5 h-60 w-full rounded-md" />
        <Skeleton className="lg:col-span-7 h-60 w-full rounded-md" />
      </div>
    </div>
  );
}

export default function ProviderDashboardPage() {
  const { user } = useMockAuth();
  const { data, isLoading, isError, error, refetch } =
    useProviderDashboardQuery({ limit: 5 });

  const bookingsStats = data?.statistics?.bookings ?? {};
  const servicesStats = data?.statistics?.services ?? {};
  const reviewsStats = data?.statistics?.reviews ?? {};
  const ratingDistribution = reviewsStats.ratingDistribution ?? {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  const recentBookings = data?.recentActivity?.bookings ?? [];

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal">
            Business Overview
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-navy">
            {user?.providerProfile?.businessName || user?.name || "Provider"}
          </h1>
          <p className="mt-1 text-sm text-charcoal">
            Manage incoming booking requests, active service listings, and
            customer ratings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href={ROUTES.PROVIDER.NEW_SERVICE}>
            <Button variant="primary" size="sm">
              Add Service
            </Button>
          </Link>
          <Link href={ROUTES.PROVIDER.AVAILABILITY}>
            <Button variant="outline" size="sm">
              Manage Availability
            </Button>
          </Link>
          <Link href={ROUTES.PROVIDER.EARNINGS}>
            <Button variant="outline" size="sm">
              View Earnings
            </Button>
          </Link>
        </div>
      </section>

      {isLoading ? (
        <ProviderDashboardSkeleton />
      ) : isError ? (
        <ErrorState
          title="Unable to load provider dashboard"
          message={
            error?.message ||
            "Please ensure you are signed in with your provider session and try again."
          }
          onRetry={refetch}
        />
      ) : (
        <>
          <section aria-label="Provider summary statistics">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Active Services"
                value={servicesStats.activeServices ?? 0}
                subtitle={`${servicesStats.totalServices ?? 0} total (${servicesStats.inactiveServices ?? 0} inactive)`}
                accent="navy"
              />
              <StatCard
                label="Pending Requests"
                value={bookingsStats.pendingApprovalBookings ?? 0}
                subtitle={`${bookingsStats.approvedBookings ?? 0} approved upcoming`}
                accent="gold"
              />
              <StatCard
                label="Completed Jobs"
                value={bookingsStats.completedBookings ?? 0}
                subtitle={`${bookingsStats.totalBookings ?? 0} total bookings`}
                accent="teal"
              />
              <StatCard
                label="Average Rating"
                value={
                  reviewsStats.totalReviews > 0
                    ? `${reviewsStats.averageRating} / 5`
                    : "—"
                }
                subtitle={`${reviewsStats.totalReviews ?? 0} verified reviews`}
                accent="teal"
              />
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 bg-surface border border-mist rounded-md p-6">
              <h2 className="font-display text-lg font-semibold text-navy">
                Rating distribution
              </h2>
              <p className="text-xs text-charcoal mt-0.5">
                Breakdown across {reviewsStats.totalReviews ?? 0} customer
                reviews.
              </p>

              <div className="mt-5 space-y-3">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = ratingDistribution[star] ?? 0;
                  const total = reviewsStats.totalReviews ?? 0;
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={star} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-navy">
                          {star} {star === 1 ? "star" : "stars"}
                        </span>
                        <span className="text-charcoal">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full bg-mist/70 rounded-sm overflow-hidden">
                        <div
                          className="h-full bg-gold rounded-sm"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-mist grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-charcoal">Declined bookings: </span>
                  <strong className="text-navy">
                    {bookingsStats.declinedBookings ?? 0}
                  </strong>
                </div>
                <div>
                  <span className="text-charcoal">Cancelled bookings: </span>
                  <strong className="text-navy">
                    {bookingsStats.cancelledBookings ?? 0}
                  </strong>
                </div>
              </div>
            </section>

            <section className="lg:col-span-7 bg-surface border border-mist rounded-md p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-mist">
                <div>
                  <h2 className="font-display text-lg font-semibold text-navy">
                    Recent booking activity
                  </h2>
                  <p className="text-xs text-charcoal mt-0.5">
                    Latest customer requests assigned to your workspace.
                  </p>
                </div>
                <Link
                  href={ROUTES.PROVIDER.BOOKINGS}
                  className="text-xs font-medium text-teal hover:underline"
                >
                  Manage bookings →
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    title="No booking activity yet"
                    description="New customer bookings will appear here once scheduled."
                  />
                </div>
              ) : (
                <div className="mt-4 divide-y divide-mist">
                  {recentBookings.map((booking) => (
                    <div
                      key={booking.bookingId}
                      className="py-4 first:pt-2 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-navy">
                            {booking.serviceTitle}
                          </h3>
                          <BookingStatusBadge status={booking.bookingStatus} />
                          <BookingStatusBadge
                            status={booking.paymentStatus}
                            type="payment"
                          />
                        </div>
                        <p className="mt-1 text-xs text-charcoal">
                          {booking.customerName || "Customer"} ·{" "}
                          {formatAppointmentDate(booking.appointmentStart)} ·{" "}
                          {formatAppointmentTimeRange(
                            booking.appointmentStart,
                            booking.appointmentEnd
                          )}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <span className="text-sm font-semibold text-navy">
                          {formatCurrency(
                            booking.priceSnapshot?.amount,
                            booking.priceSnapshot?.currency
                          )}
                        </span>
                        <Link
                          href={ROUTES.PROVIDER.BOOKING_DETAIL(
                            booking.bookingId
                          )}
                        >
                          <Button variant="outline" size="sm">
                            Review
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
