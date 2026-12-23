"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS, BOOKING_STATUS_LABELS } from "@/constants/statuses";
import { useAdminBookingsQuery } from "@/features/admin/useAdminQueries";
import { formatProviderBooking } from "@/features/bookings/providerBookings";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";

const PAGE_SIZE = 10;

const BOOKING_STATUS_OPTIONS = Object.values(BOOKING_STATUS).map((s) => ({
  value: s,
  label: BOOKING_STATUS_LABELS[s],
}));

export default function AdminBookingsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useAdminBookingsQuery({
    status: bookingStatusFilter,
    page: currentPage,
    limit: PAGE_SIZE,
  });

  const bookings = useMemo(
    () => (data?.items ?? []).map(formatProviderBooking),
    [data?.items]
  );
  const pagination = data?.pagination ?? {
    currentPage,
    limit: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  };

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter(
      (b) =>
        b._id.toLowerCase().includes(q) ||
        b.serviceTitle.toLowerCase().includes(q) ||
        String(b.customerId).toLowerCase().includes(q) ||
        String(b.providerId).toLowerCase().includes(q)
    );
  }, [bookings, searchQuery]);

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
          Platform-wide booking ledger. Booking and payment statuses are
          tracked independently.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7">
            <Input
              label="Search current page"
              placeholder="Booking ID, service title, customer ID, or provider ID"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-5">
            <Select
              label="Booking status"
              placeholder="All booking statuses"
              options={BOOKING_STATUS_OPTIONS}
              value={bookingStatusFilter}
              onChange={(e) => {
                setBookingStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div
          className="space-y-3"
          aria-busy="true"
          aria-label="Loading bookings"
        >
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load bookings"
          message={error?.message || "Could not fetch platform bookings."}
          onRetry={refetch}
        />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          title="No matching bookings"
          description="Try clearing your search or booking status filter."
          action={
            searchQuery || bookingStatusFilter ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setBookingStatusFilter("");
                  setCurrentPage(1);
                }}
              >
                Reset filters
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="bg-surface border border-mist rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-warm-white border-b border-mist text-xs font-semibold uppercase tracking-wider text-charcoal">
                    <th className="py-3 px-4">Booking</th>
                    <th className="py-3 px-4">Appointment</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Booking Status</th>
                    <th className="py-3 px-4">Payment Status</th>
                    <th className="py-3 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist text-sm">
                  {filteredBookings.map((b) => (
                    <tr key={b._id} className="hover:bg-warm-white/60">
                      <td className="py-3.5 px-4">
                        <Link
                          href={ROUTES.ADMIN.BOOKING_DETAIL(b._id)}
                          className="font-semibold text-navy hover:text-teal hover:underline"
                        >
                          {b.serviceTitle}
                        </Link>
                        <p className="text-xs font-mono text-charcoal">
                          #{b._id.slice(-8).toUpperCase()}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-charcoal">
                        <p className="font-medium text-navy">
                          {formatAppointmentDate(b.appointmentStart)}
                        </p>
                        <p>
                          {formatAppointmentTimeRange(
                            b.appointmentStart,
                            b.appointmentEnd
                          )}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-navy">
                        {formatCurrency(
                          b.priceSnapshot?.amount,
                          b.priceSnapshot?.currency
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <BookingStatusBadge status={b.bookingStatus} />
                      </td>
                      <td className="py-3.5 px-4">
                        <BookingStatusBadge
                          status={b.paymentStatus}
                          type="payment"
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link href={ROUTES.ADMIN.BOOKING_DETAIL(b._id)}>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            currentPage={pagination.currentPage || currentPage}
            totalPages={Math.max(1, pagination.totalPages || 1)}
            totalItems={pagination.totalItems || 0}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
