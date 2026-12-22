"use client";

import Link from "next/link";
import {
  StatCard,
  Button,
  BookingStatusBadge,
  EmptyState,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS } from "@/constants/statuses";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { mockBookings, mockCustomerDashboard } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import { enrichCustomerBooking } from "@/features/bookings/customerBookings";

export default function CustomerDashboardPage() {
  const { user } = useMockAuth();

  const customerBookings = mockBookings
    .filter((b) => !user?._id || b.customerId === user._id)
    .map(enrichCustomerBooking);

  const upcomingBookings = customerBookings.filter(
    (b) =>
      b.bookingStatus === BOOKING_STATUS.PENDING_PAYMENT ||
      b.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL ||
      b.bookingStatus === BOOKING_STATUS.APPROVED
  );

  const recentBookings = [...customerBookings]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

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

      <section aria-label="Booking summary statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Total Bookings"
            value={mockCustomerDashboard.totalBookings}
            subtitle="All-time requests"
            accent="navy"
          />
          <StatCard
            label="Upcoming"
            value={mockCustomerDashboard.upcomingBookings}
            subtitle="Scheduled or pending"
            accent="gold"
          />
          <StatCard
            label="Completed"
            value={mockCustomerDashboard.completedBookings}
            subtitle="Finished services"
            accent="teal"
          />
          <StatCard
            label="Cancelled"
            value={mockCustomerDashboard.cancelledBookings}
            subtitle="Released slots"
            accent="navy"
          />
        </div>
      </section>

      <section className="bg-surface border border-mist rounded-md p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-mist">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy">
              Upcoming bookings
            </h2>
            <p className="text-xs text-charcoal mt-0.5">
              Appointments awaiting approval or confirmed for service.
            </p>
          </div>
          <Link
            href={ROUTES.CUSTOMER.BOOKINGS}
            className="text-xs font-medium text-teal hover:underline"
          >
            All bookings →
          </Link>
        </div>

        {upcomingBookings.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No upcoming bookings"
              description="You have no scheduled services right now. Browse services to book an appointment."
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
            {upcomingBookings.map((booking) => (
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
                    {booking.providerName} ·{" "}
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
                  <Link href={ROUTES.CUSTOMER.BOOKING_DETAIL(booking._id)}>
                    <Button variant="outline" size="sm">
                      View Details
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

        {recentBookings.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No booking activity yet"
              description="Your recent bookings and status updates will appear here."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-mist text-xs uppercase tracking-wider text-charcoal">
                  <th className="py-2.5 pr-4 font-medium">Service</th>
                  <th className="py-2.5 pr-4 font-medium">Provider</th>
                  <th className="py-2.5 pr-4 font-medium">Appointment</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {recentBookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-warm-white/60">
                    <td className="py-3 pr-4 font-medium text-navy">
                      <Link
                        href={ROUTES.CUSTOMER.BOOKING_DETAIL(booking._id)}
                        className="hover:text-teal hover:underline"
                      >
                        {booking.serviceTitle}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-charcoal">
                      {booking.providerName}
                    </td>
                    <td className="py-3 pr-4 text-charcoal whitespace-nowrap">
                      {formatAppointmentDate(booking.appointmentStart)}
                    </td>
                    <td className="py-3 pr-4">
                      <BookingStatusBadge status={booking.bookingStatus} />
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

