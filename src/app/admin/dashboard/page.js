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
import { BOOKING_STATUS, BOOKING_STATUS_LABELS } from "@/constants/statuses";
import { useAdminDashboardQuery } from "@/features/dashboards/useDashboardQueries";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatAppointmentDate } from "@/utils/formatDate";

function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-md" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Skeleton className="lg:col-span-5 h-64 w-full rounded-md" />
        <Skeleton className="lg:col-span-7 h-64 w-full rounded-md" />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { data, isLoading, isError, error, refetch } = useAdminDashboardQuery({
    limit: 5,
  });

  const userStats = data?.statistics?.users ?? {};
  const serviceStats = data?.statistics?.services ?? {};
  const bookingStats = data?.statistics?.bookings ?? {};
  const paymentStats = data?.statistics?.payments ?? {};
  const reviewStats = data?.statistics?.reviews ?? {};
  const byCurrency = paymentStats.byCurrency ?? [];
  const recentBookings = data?.recentActivity?.recentBookings ?? [];
  const recentPayments = data?.recentActivity?.recentPayments ?? [];
  const recentUsers = data?.recentActivity?.recentUsers ?? [];

  const totalBookings = bookingStats.totalBookings ?? 0;
  const bookingStatusCounts = {
    [BOOKING_STATUS.PENDING_PAYMENT]: bookingStats.pendingPayment ?? 0,
    [BOOKING_STATUS.PENDING_APPROVAL]: bookingStats.pendingApproval ?? 0,
    [BOOKING_STATUS.APPROVED]: bookingStats.approved ?? 0,
    [BOOKING_STATUS.COMPLETED]: bookingStats.completed ?? 0,
    [BOOKING_STATUS.DECLINED]: bookingStats.declined ?? 0,
    [BOOKING_STATUS.CANCELLED]: bookingStats.cancelled ?? 0,
  };

  const bookingDistribution = Object.values(BOOKING_STATUS).map((status) => {
    const count = bookingStatusCounts[status] ?? 0;
    const percentage =
      totalBookings > 0 ? Math.round((count / totalBookings) * 100) : 0;
    return {
      status,
      label: BOOKING_STATUS_LABELS[status],
      count,
      percentage,
    };
  });

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal">
            Platform Operations
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-navy">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-charcoal">
            Monitor users, service listings, booking lifecycles, reviews, and
            payment volume across Dorkar.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link href={ROUTES.ADMIN.USERS}>
            <Button variant="outline" size="sm">
              Manage Users
            </Button>
          </Link>
          <Link href={ROUTES.ADMIN.BOOKINGS}>
            <Button variant="primary" size="sm">
              View Bookings
            </Button>
          </Link>
        </div>
      </section>

      {isLoading ? (
        <AdminDashboardSkeleton />
      ) : isError ? (
        <ErrorState
          title="Unable to load admin dashboard"
          message={
            error?.message ||
            "Please ensure you are signed in with an administrator account and try again."
          }
          onRetry={refetch}
        />
      ) : (
        <>
          <section aria-label="Platform metrics">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Registered Users"
                value={userStats.totalUsers ?? 0}
                subtitle={`${userStats.totalCustomers ?? 0} customers · ${userStats.totalProviders ?? 0} providers (${userStats.blockedUsers ?? 0} blocked)`}
                accent="navy"
              />
              <StatCard
                label="Active Services"
                value={serviceStats.activeServices ?? 0}
                subtitle={`${serviceStats.totalServices ?? 0} total (${serviceStats.inactiveServices ?? 0} inactive)`}
                accent="teal"
              />
              <StatCard
                label="Total Bookings"
                value={totalBookings}
                subtitle={`${bookingStats.pendingApproval ?? 0} pending · ${bookingStats.completed ?? 0} completed`}
                accent="gold"
              />
              <StatCard
                label="Collected Volume"
                value={formatCurrency(
                  data?.totalTransactionVolume ?? 0,
                  data?.currency || "BDT"
                )}
                subtitle={`${paymentStats.paidPayments ?? 0} paid · ${paymentStats.refundedPayments ?? 0} refunded`}
                accent="teal"
              />
            </div>
          </section>

          <section className="bg-surface border border-mist rounded-md p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-mist">
              <div>
                <h2 className="font-display text-lg font-semibold text-navy">
                  Payment &amp; review summary
                </h2>
                <p className="text-xs text-charcoal mt-0.5">
                  Currency-separated gateway totals and verified platform
                  ratings.
                </p>
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-charcoal">
                <span>
                  Attempts:{" "}
                  <strong className="text-navy">
                    {paymentStats.totalPaymentAttempts ?? 0}
                  </strong>
                </span>
                <span>
                  Failed:{" "}
                  <strong className="text-navy">
                    {paymentStats.failedPayments ?? 0}
                  </strong>
                </span>
                <span>
                  Reviews:{" "}
                  <strong className="text-navy">
                    {reviewStats.totalReviews ?? 0}
                  </strong>{" "}
                  (avg{" "}
                  <strong className="text-navy">
                    {reviewStats.totalReviews > 0
                      ? `${reviewStats.overallAverageRating} / 5`
                      : "—"}
                  </strong>
                  )
                </span>
              </div>
            </div>

            {byCurrency.length === 0 ? (
              <p className="mt-4 text-xs text-charcoal">
                No confirmed payment volume recorded yet.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {byCurrency.map((group) => (
                  <div
                    key={group.currency}
                    className="border border-mist rounded-md p-3 text-xs space-y-1 bg-warm-white/40"
                  >
                    <div className="font-semibold text-navy">
                      {group.currency}
                    </div>
                    <div className="text-charcoal">
                      Collected:{" "}
                      <strong className="text-navy">
                        {formatCurrency(
                          group.totalCollectedAmount,
                          group.currency
                        )}
                      </strong>
                    </div>
                    <div className="text-charcoal">
                      Refunded:{" "}
                      <strong className="text-navy">
                        {formatCurrency(
                          group.totalRefundedAmount,
                          group.currency
                        )}
                      </strong>
                    </div>
                    <div className="text-charcoal">
                      Net:{" "}
                      <strong className="text-teal">
                        {formatCurrency(
                          group.netCollectedAfterRefunds,
                          group.currency
                        )}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 bg-surface border border-mist rounded-md p-6">
              <h2 className="font-display text-lg font-semibold text-navy">
                Booking status breakdown
              </h2>
              <p className="text-xs text-charcoal mt-0.5">
                Distribution across all {totalBookings} platform bookings.
              </p>

              <div className="mt-5 space-y-3.5">
                {bookingDistribution.map((row) => (
                  <div key={row.status} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-navy">{row.label}</span>
                      <span className="text-charcoal">
                        {row.count} ({row.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-mist/70 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-navy rounded-sm"
                        style={{ width: `${row.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-7 bg-surface border border-mist rounded-md p-6">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-mist">
                <div>
                  <h2 className="font-display text-lg font-semibold text-navy">
                    Recent bookings
                  </h2>
                  <p className="text-xs text-charcoal mt-0.5">
                    Latest platform bookings and payment verification states.
                  </p>
                </div>
                <Link
                  href={ROUTES.ADMIN.PAYMENTS}
                  className="text-xs font-medium text-teal hover:underline"
                >
                  Payment ledger →
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    title="No recent bookings"
                    description="Platform bookings will appear here once created."
                  />
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-mist text-xs uppercase tracking-wider text-charcoal">
                        <th className="py-2 pr-4 font-medium">Service</th>
                        <th className="py-2 pr-4 font-medium">Date</th>
                        <th className="py-2 pr-4 font-medium">Booking</th>
                        <th className="py-2 pr-4 font-medium">Payment</th>
                        <th className="py-2 text-right font-medium">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-mist">
                      {recentBookings.map((booking) => (
                        <tr
                          key={booking.bookingId}
                          className="hover:bg-warm-white/60"
                        >
                          <td className="py-3 pr-4">
                            <Link
                              href={ROUTES.ADMIN.BOOKING_DETAIL(
                                booking.bookingId
                              )}
                              className="font-medium text-navy hover:text-teal"
                            >
                              {booking.priceSnapshot?.serviceTitle || "Booking"}
                            </Link>
                          </td>
                          <td className="py-3 pr-4 text-xs text-charcoal whitespace-nowrap">
                            {formatAppointmentDate(booking.appointmentStart)}
                          </td>
                          <td className="py-3 pr-4">
                            <BookingStatusBadge status={booking.bookingStatus} />
                          </td>
                          <td className="py-3 pr-4">
                            <BookingStatusBadge
                              status={booking.paymentStatus}
                              type="payment"
                            />
                          </td>
                          <td className="py-3 text-right font-semibold text-navy whitespace-nowrap">
                            {formatCurrency(
                              booking.priceSnapshot?.amount,
                              booking.priceSnapshot?.currency
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {(recentPayments.length > 0 || recentUsers.length > 0) && (
                <div className="mt-5 pt-4 border-t border-mist grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <h3 className="font-semibold text-navy mb-1.5">
                      Recent payments ({recentPayments.length})
                    </h3>
                    <ul className="space-y-1 text-charcoal">
                      {recentPayments.slice(0, 3).map((p) => (
                        <li
                          key={p.paymentId}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="font-mono">
                            #{String(p.paymentId).slice(-6).toUpperCase()}
                          </span>
                          <span>{p.status}</span>
                          <span className="font-medium text-navy">
                            {formatCurrency(p.amount, p.currency)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-navy mb-1.5">
                      Recent users ({recentUsers.length})
                    </h3>
                    <ul className="space-y-1 text-charcoal">
                      {recentUsers.slice(0, 3).map((u) => (
                        <li
                          key={u.userId}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate text-navy font-medium">
                            {u.name}
                          </span>
                          <span>
                            {u.role} · {u.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
