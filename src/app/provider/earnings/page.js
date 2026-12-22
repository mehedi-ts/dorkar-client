"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  Input,
  StatCard,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS, PAYMENT_STATUS } from "@/constants/statuses";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { mockBookings } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatAppointmentDate } from "@/utils/formatDate";
import { enrichProviderBooking } from "@/features/bookings/providerBookings";

export default function ProviderEarningsPage() {
  const { user } = useMockAuth();
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const providerRecords = useMemo(
    () =>
      mockBookings
        .filter((b) => !user?._id || b.providerId === user._id)
        .map(enrichProviderBooking),
    [user]
  );

  const filteredRecords = useMemo(() => {
    return providerRecords.filter((record) => {
      const dateKey = (record.paymentPaidAt || record.createdAt || "").slice(
        0,
        10
      );
      if (fromDate && dateKey < fromDate) return false;
      if (toDate && dateKey > toDate) return false;
      return true;
    });
  }, [providerRecords, fromDate, toDate]);

  const completedJobsCount = filteredRecords.filter(
    (r) => r.bookingStatus === BOOKING_STATUS.COMPLETED
  ).length;

  const confirmedPaidTotal = filteredRecords
    .filter(
      (r) =>
        r.bookingStatus === BOOKING_STATUS.COMPLETED &&
        r.paymentStatus === PAYMENT_STATUS.PAID
    )
    .reduce((sum, r) => sum + (r.priceSnapshot?.amount || 0), 0);

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          Earnings &amp; Payment History
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          Earnings summary
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          Earnings reflect completed bookings with confirmed payments. Booking
          completion and payment verification are tracked separately.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            label="Completed & Paid Earnings"
            value={formatCurrency(confirmedPaidTotal, "BDT")}
            subtitle="Verified completed jobs"
            accent="teal"
          />
          <StatCard
            label="Completed Jobs"
            value={completedJobsCount}
            subtitle="Filtered date range"
            accent="navy"
          />
        </div>
      </section>

      <section className="bg-surface border border-mist rounded-md p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-mist">
          <div>
            <h2 className="font-display text-lg font-semibold text-navy">
              Payment records
            </h2>
            <p className="text-xs text-charcoal mt-0.5">
              Includes paid, pending, and refunded booking transactions.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <Input
              label="From"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
            <Input
              label="To"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
            {(fromDate || toDate) && (
              <Button
                variant="outline"
                size="sm"
                className="h-10"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                }}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <EmptyState
            title="No payment records in range"
            description="Adjust the date filters to view your booking payment history."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-mist text-xs uppercase tracking-wider text-charcoal">
                  <th className="py-2.5 pr-4 font-medium">Booking Ref</th>
                  <th className="py-2.5 pr-4 font-medium">Service</th>
                  <th className="py-2.5 pr-4 font-medium">Date</th>
                  <th className="py-2.5 pr-4 font-medium">Booking Status</th>
                  <th className="py-2.5 pr-4 font-medium">Payment Status</th>
                  <th className="py-2.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {filteredRecords.map((record) => (
                  <tr key={record._id} className="hover:bg-warm-white/60">
                    <td className="py-3 pr-4 font-mono text-xs text-navy">
                      <Link
                        href={ROUTES.PROVIDER.BOOKING_DETAIL(record._id)}
                        className="text-teal hover:underline"
                      >
                        #{record._id.slice(-6).toUpperCase()}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 font-medium text-navy">
                      {record.serviceTitle}
                    </td>
                    <td className="py-3 pr-4 text-charcoal whitespace-nowrap">
                      {formatAppointmentDate(
                        record.paymentPaidAt || record.createdAt
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <BookingStatusBadge status={record.bookingStatus} />
                    </td>
                    <td className="py-3 pr-4">
                      <BookingStatusBadge
                        status={record.paymentStatus}
                        type="payment"
                      />
                    </td>
                    <td className="py-3 text-right font-semibold text-navy whitespace-nowrap">
                      {formatCurrency(
                        record.priceSnapshot?.amount,
                        record.priceSnapshot?.currency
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
