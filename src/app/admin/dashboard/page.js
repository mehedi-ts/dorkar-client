"use client";

import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  StatCard,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { ROLES } from "@/constants/roles";
import {
  BOOKING_STATUS,
  BOOKING_STATUS_LABELS,
  PAYMENT_STATUS,
  SERVICE_STATUS,
} from "@/constants/statuses";
import {
  mockBookings,
  mockPayments,
  mockServices,
  mockUsers,
} from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatAppointmentDate } from "@/utils/formatDate";
import { enrichProviderBooking } from "@/features/bookings/providerBookings";

export default function AdminDashboardPage() {
  const totalUsers = mockUsers.length;
  const totalCustomers = mockUsers.filter(
    (u) => u.role === ROLES.CUSTOMER
  ).length;
  const totalProviders = mockUsers.filter(
    (u) => u.role === ROLES.PROVIDER
  ).length;
  const activeServices = mockServices.filter(
    (s) => s.status === SERVICE_STATUS.ACTIVE
  ).length;

  const totalBookings = mockBookings.length;
  const pendingBookings = mockBookings.filter(
    (b) => b.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL
  ).length;
  const completedBookings = mockBookings.filter(
    (b) => b.bookingStatus === BOOKING_STATUS.COMPLETED
  ).length;

  const confirmedPayments = mockPayments.filter(
    (p) => p.status === PAYMENT_STATUS.PAID
  );
  const confirmedVolume = confirmedPayments.reduce(
    (sum, p) => sum + (p.amount || 0),
    0
  );

  const bookingDistribution = Object.values(BOOKING_STATUS).map((status) => {
    const count = mockBookings.filter(
      (b) => b.bookingStatus === status
    ).length;
    const percentage =
      totalBookings > 0 ? Math.round((count / totalBookings) * 100) : 0;
    return {
      status,
      label: BOOKING_STATUS_LABELS[status],
      count,
      percentage,
    };
  });

  const recentActivity = [...mockBookings]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map(enrichProviderBooking);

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
            Monitor users, service listings, booking lifecycles, and confirmed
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

      <section aria-label="Platform metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Registered Users"
            value={totalUsers}
            subtitle={`${totalCustomers} customers · ${totalProviders} providers`}
            accent="navy"
          />
          <StatCard
            label="Active Services"
            value={activeServices}
            subtitle={`${mockServices.length} total listings`}
            accent="teal"
          />
          <StatCard
            label="Total Bookings"
            value={totalBookings}
            subtitle={`${pendingBookings} pending · ${completedBookings} completed`}
            accent="gold"
          />
          <StatCard
            label="Confirmed Payments"
            value={formatCurrency(confirmedVolume, "BDT")}
            subtitle={`${confirmedPayments.length} paid transactions`}
            accent="teal"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 bg-surface border border-mist rounded-md p-6">
          <h2 className="font-display text-lg font-semibold text-navy">
            Booking status breakdown
          </h2>
          <p className="text-xs text-charcoal mt-0.5">
            Distribution across all {totalBookings} mock platform bookings.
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
                Recent platform activity
              </h2>
              <p className="text-xs text-charcoal mt-0.5">
                Latest bookings and payment verification states.
              </p>
            </div>
            <Link
              href={ROUTES.ADMIN.PAYMENTS}
              className="text-xs font-medium text-teal hover:underline"
            >
              Payment ledger →
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-mist text-xs uppercase tracking-wider text-charcoal">
                  <th className="py-2 pr-3 font-medium">Service</th>
                  <th className="py-2 pr-3 font-medium">Date</th>
                  <th className="py-2 pr-3 font-medium">Booking</th>
                  <th className="py-2 pr-3 font-medium">Payment</th>
                  <th className="py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {recentActivity.map((item) => (
                  <tr key={item._id} className="hover:bg-warm-white/60">
                    <td className="py-3 pr-3 font-medium text-navy">
                      <Link
                        href={ROUTES.ADMIN.BOOKING_DETAIL(item._id)}
                        className="hover:text-teal hover:underline"
                      >
                        {item.serviceTitle}
                      </Link>
                    </td>
                    <td className="py-3 pr-3 text-xs text-charcoal whitespace-nowrap">
                      {formatAppointmentDate(item.createdAt)}
                    </td>
                    <td className="py-3 pr-3">
                      <BookingStatusBadge status={item.bookingStatus} />
                    </td>
                    <td className="py-3 pr-3">
                      <BookingStatusBadge
                        status={item.paymentStatus}
                        type="payment"
                      />
                    </td>
                    <td className="py-3 text-right font-semibold text-navy whitespace-nowrap">
                      {formatCurrency(
                        item.priceSnapshot?.amount,
                        item.priceSnapshot?.currency
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

