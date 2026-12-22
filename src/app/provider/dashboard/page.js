"use client";

import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  StatCard,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS, SERVICE_STATUS } from "@/constants/statuses";
import { useMockAuth } from "@/providers/MockAuthProvider";
import {
  mockBookings,
  mockProviderDashboard,
  mockServices,
} from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import { enrichProviderBooking } from "@/features/bookings/providerBookings";

export default function ProviderDashboardPage() {
  const { user } = useMockAuth();

  const providerServices = mockServices.filter(
    (s) => !user?._id || s.providerId === user._id
  );
  const activeServicesCount = providerServices.filter(
    (s) => s.status === SERVICE_STATUS.ACTIVE
  ).length;

  const providerBookings = mockBookings
    .filter((b) => !user?._id || b.providerId === user._id)
    .map(enrichProviderBooking);

  const pendingRequestsCount = providerBookings.filter(
    (b) => b.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL
  ).length;

  const upcomingAppointments = providerBookings.filter(
    (b) =>
      b.bookingStatus === BOOKING_STATUS.APPROVED ||
      b.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL
  );

  const completedJobsCount = providerBookings.filter(
    (b) => b.bookingStatus === BOOKING_STATUS.COMPLETED
  ).length;

  const recentActivity = [...providerBookings]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal">
            Business Overview
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-navy">
            {user?.providerProfile?.businessName || user?.name}
          </h1>
          <p className="mt-1 text-sm text-charcoal">
            Manage incoming booking requests, active service listings, and
            scheduled appointments.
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
          <Link href={ROUTES.PROVIDER.BOOKINGS}>
            <Button variant="outline" size="sm">
              View Bookings
            </Button>
          </Link>
        </div>
      </section>

      <section aria-label="Provider summary statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          <StatCard
            label="Active Services"
            value={activeServicesCount}
            subtitle={`${providerServices.length} total listings`}
            accent="navy"
          />
          <StatCard
            label="Pending Requests"
            value={pendingRequestsCount}
            subtitle="Awaiting approval"
            accent="gold"
          />
          <StatCard
            label="Upcoming Jobs"
            value={upcomingAppointments.length}
            subtitle="Approved & pending"
            accent="navy"
          />
          <StatCard
            label="Completed Jobs"
            value={completedJobsCount}
            subtitle="Verified completions"
            accent="teal"
          />
          <StatCard
            label="Confirmed Earnings"
            value={formatCurrency(
              mockProviderDashboard.earningsSummary.totalEarnings,
              mockProviderDashboard.earningsSummary.currency
            )}
            subtitle="From paid bookings"
            accent="teal"
          />
        </div>
      </section>

      <section className="bg-surface border border-mist rounded-md p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-mist">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy">
              Upcoming appointments
            </h2>
            <p className="text-xs text-charcoal mt-0.5">
              Paid requests awaiting your confirmation or scheduled for service.
            </p>
          </div>
          <Link
            href={ROUTES.PROVIDER.BOOKINGS}
            className="text-xs font-medium text-teal hover:underline"
          >
            Manage bookings →
          </Link>
        </div>

        {upcomingAppointments.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No upcoming appointments"
              description="New paid customer bookings will appear here for your review."
            />
          </div>
        ) : (
          <div className="mt-4 divide-y divide-mist">
            {upcomingAppointments.map((booking) => (
              <div
                key={booking._id}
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
                    {booking.customerName} · {booking.address?.area} ·{" "}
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
                  <Link href={ROUTES.PROVIDER.BOOKING_DETAIL(booking._id)}>
                    <Button variant="outline" size="sm">
                      Open Job
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-surface border border-mist rounded-md p-6">
        <div className="pb-4 border-b border-mist">
          <h2 className="font-display text-lg font-semibold text-navy">
            Recent booking activity
          </h2>
        </div>

        {recentActivity.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No recent activity"
              description="Booking requests and status updates will appear here."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-mist text-xs uppercase tracking-wider text-charcoal">
                  <th className="py-2.5 pr-4 font-medium">Service</th>
                  <th className="py-2.5 pr-4 font-medium">Customer</th>
                  <th className="py-2.5 pr-4 font-medium">Date</th>
                  <th className="py-2.5 pr-4 font-medium">Booking</th>
                  <th className="py-2.5 pr-4 font-medium">Payment</th>
                  <th className="py-2.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {recentActivity.map((booking) => (
                  <tr key={booking._id} className="hover:bg-warm-white/60">
                    <td className="py-3 pr-4 font-medium text-navy">
                      <Link
                        href={ROUTES.PROVIDER.BOOKING_DETAIL(booking._id)}
                        className="hover:text-teal hover:underline"
                      >
                        {booking.serviceTitle}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-charcoal">
                      {booking.customerName}
                    </td>
                    <td className="py-3 pr-4 text-charcoal whitespace-nowrap">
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
      </section>
    </div>
  );
}

