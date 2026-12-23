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
import { useCustomerDashboardQuery } from "@/features/dashboards/useDashboardQueries";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";

function CustomerDashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-md" />
        ))}
      </div>
      <Skeleton className="h-44 w-full rounded-md" />
      <Skeleton className="h-56 w-full rounded-md" />
    </div>
  );
}

export default function CustomerDashboardPage() {
  const { user } = useMockAuth();
  const { data, isLoading, isError, error, refetch } =
    useCustomerDashboardQuery({ limit: 5 });

  const recentBookings = data?.recentBookings ?? [];

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal">
            Customer Overview
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-navy">
            Welcome back, {user?.name?.split(" ")[0] || "Customer"}
          </h1>
          <p className="mt-1 text-sm text-charcoal">
            Track your upcoming appointments, payment status, and recent service
            history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href={ROUTES.SERVICES}>
            <Button variant="primary" size="md">
              Browse Services
            </Button>
          </Link>
          <Link href={ROUTES.CUSTOMER.BOOKINGS}>
            <Button variant="outline" size="md">
              View Bookings
            </Button>
          </Link>
        </div>
      </section>

      {isLoading ? (
        <CustomerDashboardSkeleton />
      ) : isError ? (
        <ErrorState
          title="Unable to load customer dashboard"
          message={
            error?.message ||
            "Please ensure you are signed in with your customer session and try again."
          }
          onRetry={refetch}
        />
      ) : (
        <>
          <section aria-label="Booking summary statistics">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Total Bookings"
                value={data?.totalBookings ?? 0}
                subtitle={`${data?.upcomingBookings ?? 0} upcoming`}
                accent="navy"
              />
              <StatCard
                label="Pending Action"
                value={
                  (data?.pendingPaymentBookings ?? 0) +
                  (data?.pendingApprovalBookings ?? 0)
                }
                subtitle={`${data?.pendingPaymentBookings ?? 0} unpaid · ${data?.pendingApprovalBookings ?? 0} awaiting approval`}
                accent="gold"
              />
              <StatCard
                label="Approved & Completed"
                value={
                  (data?.approvedBookings ?? 0) + (data?.completedBookings ?? 0)
                }
                subtitle={`${data?.approvedBookings ?? 0} approved · ${data?.completedBookings ?? 0} completed`}
                accent="teal"
              />
              <StatCard
                label="Cancelled & Declined"
                value={
                  (data?.cancelledBookings ?? 0) + (data?.declinedBookings ?? 0)
                }
                subtitle={`${data?.cancelledBookings ?? 0} cancelled · ${data?.declinedBookings ?? 0} declined`}
                accent="navy"
              />
            </div>
          </section>

          <section className="bg-surface border border-mist rounded-md p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-mist">
              <div>
                <h2 className="font-display text-lg font-semibold text-navy">
                  Reviews submitted
                </h2>
                <p className="text-xs text-charcoal mt-0.5">
                  Verified feedback you have shared after completed bookings.
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-charcoal">
                  Total reviews:{" "}
                  <strong className="text-navy">{data?.reviewCount ?? 0}</strong>
                </span>
                <span className="text-charcoal">
                  Average given:{" "}
                  <strong className="text-navy">
                    {data?.reviewCount > 0
                      ? `${data.averageRatingGiven} / 5`
                      : "—"}
                  </strong>
                </span>
              </div>
            </div>
          </section>

          <section className="bg-surface border border-mist rounded-md p-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-mist">
              <div>
                <h2 className="font-display text-lg font-semibold text-navy">
                  Recent bookings
                </h2>
                <p className="text-xs text-charcoal mt-0.5">
                  Your latest service bookings and payment statuses.
                </p>
              </div>
              <Link
                href={ROUTES.CUSTOMER.BOOKINGS}
                className="text-xs font-medium text-teal hover:underline"
              >
                All bookings →
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No bookings yet"
                  description="You have not booked any services yet. Browse services to schedule your first appointment."
                  action={
                    <Link href={ROUTES.SERVICES}>
                      <Button variant="secondary" size="sm">
                        Browse Services
                      </Button>
                    </Link>
                  }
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
                        {booking.providerName || "Service Provider"} ·{" "}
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
                      <Link href={ROUTES.CUSTOMER.BOOKING_DETAIL(booking.bookingId)}>
                        <Button variant="outline" size="sm">
                          Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
