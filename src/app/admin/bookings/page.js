"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  Input,
  Pagination,
  Select,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import {
  BOOKING_STATUS,
  BOOKING_STATUS_LABELS,
  PAYMENT_STATUS,
  PAYMENT_STATUS_LABELS,
} from "@/constants/statuses";
import { mockBookings } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import { enrichProviderBooking } from "@/features/bookings/providerBookings";

const PAGE_SIZE = 4;

const BOOKING_STATUS_OPTIONS = Object.values(BOOKING_STATUS).map((s) => ({
  value: s,
  label: BOOKING_STATUS_LABELS[s],
}));

const PAYMENT_STATUS_OPTIONS = Object.values(PAYMENT_STATUS).map((s) => ({
  value: s,
  label: PAYMENT_STATUS_LABELS[s],
}));

export default function AdminBookingsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const enrichedBookings = useMemo(
    () => mockBookings.map(enrichProviderBooking),
    []
  );

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedBookings.filter((b) => {
      if (bookingStatusFilter && b.bookingStatus !== bookingStatusFilter) {
        return false;
      }
      if (paymentStatusFilter && b.paymentStatus !== paymentStatusFilter) {
        return false;
      }
      if (
        dateFilter &&
        (b.appointmentStart || "").slice(0, 10) !== dateFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        b._id.toLowerCase().includes(q) ||
        b.serviceTitle.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q)
      );
    });
  }, [
    enrichedBookings,
    searchQuery,
    bookingStatusFilter,
    paymentStatusFilter,
    dateFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBookings.length / PAGE_SIZE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBookings = filteredBookings.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          Booking Operations
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          All bookings
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          Inspect platform bookings, appointment schedules, and separate
          booking/payment states.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4">
            <Input
              label="Search bookings"
              placeholder="Booking ID, customer, or service"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="lg:col-span-3">
            <Select
              label="Booking status"
              placeholder="All statuses"
              options={BOOKING_STATUS_OPTIONS}
              value={bookingStatusFilter}
              onChange={(e) => {
                setBookingStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="lg:col-span-3">
            <Select
              label="Payment status"
              placeholder="All payments"
              options={PAYMENT_STATUS_OPTIONS}
              value={paymentStatusFilter}
              onChange={(e) => {
                setPaymentStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="lg:col-span-2">
            <Input
              label="Date"
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <EmptyState
          title="No matching bookings"
          description="Adjust your search or status/date filters."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setBookingStatusFilter("");
                setPaymentStatusFilter("");
                setDateFilter("");
                setCurrentPage(1);
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="bg-surface border border-mist rounded-md p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-mist text-xs uppercase tracking-wider text-charcoal">
                  <th className="py-2.5 pr-4 font-medium">Booking</th>
                  <th className="py-2.5 pr-4 font-medium">Customer</th>
                  <th className="py-2.5 pr-4 font-medium">Appointment</th>
                  <th className="py-2.5 pr-4 font-medium">Booking Status</th>
                  <th className="py-2.5 pr-4 font-medium">Payment Status</th>
                  <th className="py-2.5 pr-4 text-right font-medium">Amount</th>
                  <th className="py-2.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {paginatedBookings.map((b) => (
                  <tr key={b._id} className="hover:bg-warm-white/60">
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-navy">{b.serviceTitle}</p>
                      <p className="font-mono text-xs text-charcoal">
                        #{b._id.slice(-6).toUpperCase()}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-charcoal">
                      {b.customerName}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-charcoal whitespace-nowrap">
                      <p>{formatAppointmentDate(b.appointmentStart)}</p>
                      <p>
                        {formatAppointmentTimeRange(
                          b.appointmentStart,
                          b.appointmentEnd
                        )}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <BookingStatusBadge status={b.bookingStatus} />
                    </td>
                    <td className="py-3.5 pr-4">
                      <BookingStatusBadge
                        status={b.paymentStatus}
                        type="payment"
                      />
                    </td>
                    <td className="py-3.5 pr-4 text-right font-semibold text-navy whitespace-nowrap">
                      {formatCurrency(
                        b.priceSnapshot?.amount,
                        b.priceSnapshot?.currency
                      )}
                    </td>
                    <td className="py-3.5 text-right">
                      <Link href={ROUTES.ADMIN.BOOKING_DETAIL(b._id)}>
                        <Button variant="outline" size="sm">
                          Inspect
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredBookings.length}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}

