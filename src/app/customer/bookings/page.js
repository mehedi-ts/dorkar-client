"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  Input,
  Modal,
  Select,
  Textarea,
  useToast,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS, BOOKING_STATUS_LABELS } from "@/constants/statuses";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { mockBookings } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import {
  enrichCustomerBooking,
  getCustomerCancellationInfo,
} from "@/features/bookings/customerBookings";

const STATUS_OPTIONS = Object.values(BOOKING_STATUS).map((status) => ({
  value: status,
  label: BOOKING_STATUS_LABELS[status],
}));

export default function CustomerBookingsPage() {
  const { user } = useMockAuth();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState(() =>
    mockBookings
      .filter((b) => !user?._id || b.customerId === user._id)
      .map(enrichCustomerBooking)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (statusFilter && booking.bookingStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        booking.serviceTitle.toLowerCase().includes(q) ||
        booking.providerName.toLowerCase().includes(q) ||
        booking._id.toLowerCase().includes(q)
      );
    });
  }, [bookings, searchQuery, statusFilter]);

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    if (!cancelReason.trim()) {
      setCancelError("Please provide a brief reason for cancellation.");
      return;
    }

    setBookings((prev) =>
      prev.map((item) =>
        item._id === cancelTarget._id
          ? {
              ...item,
              bookingStatus: BOOKING_STATUS.CANCELLED,
              cancellationReason: cancelReason.trim(),
              cancelledBy: "customer",
              cancelledAt: new Date().toISOString(),
            }
          : item
      )
    );

    showToast({
      title: "Booking cancelled (Mock)",
      message: `${cancelTarget.serviceTitle} has been cancelled.`,
      tone: "info",
    });

    setCancelTarget(null);
    setCancelReason("");
    setCancelError("");
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              Booking History
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-navy">
              My bookings
            </h1>
          </div>
          <Link href={ROUTES.SERVICES}>
            <Button variant="primary" size="sm">
              Book New Service
            </Button>
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7">
            <Input
              label="Search bookings"
              placeholder="Search by service, provider, or booking ID"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-5">
            <Select
              label="Booking status"
              placeholder="All statuses"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <EmptyState
          title="No matching bookings"
          description="Try clearing your search or status filter, or browse services to schedule a new appointment."
          action={
            searchQuery || statusFilter ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("");
                }}
              >
                Reset filters
              </Button>
            ) : (
              <Link href={ROUTES.SERVICES}>
                <Button variant="primary" size="sm">
                  Browse Services
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const cancellation = getCustomerCancellationInfo(booking);

            return (
              <article
                key={booking._id}
                className="bg-surface border border-mist rounded-md p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-navy">
                      <Link
                        href={ROUTES.CUSTOMER.BOOKING_DETAIL(booking._id)}
                        className="hover:text-teal hover:underline"
                      >
                        {booking.serviceTitle}
                      </Link>
                    </h2>
                    <BookingStatusBadge status={booking.bookingStatus} />
                    <BookingStatusBadge
                      status={booking.paymentStatus}
                      type="payment"
                    />
                  </div>

                  <p className="text-sm text-charcoal">
                    Provider:{" "}
                    <span className="font-medium text-navy">
                      {booking.providerName}
                    </span>
                  </p>

                  <p className="text-xs text-charcoal">
                    {formatAppointmentDate(booking.appointmentStart)} ·{" "}
                    {formatAppointmentTimeRange(
                      booking.appointmentStart,
                      booking.appointmentEnd
                    )}{" "}
                    ·{" "}
                    <span className="font-mono">
                      #{booking._id.slice(-6).toUpperCase()}
                    </span>
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-start sm:items-center md:items-end lg:items-center gap-3 shrink-0">
                  <span className="text-base font-semibold text-navy">
                    {formatCurrency(
                      booking.priceSnapshot?.amount,
                      booking.priceSnapshot?.currency
                    )}
                  </span>

                  <div className="flex items-center gap-2">
                    <Link href={ROUTES.CUSTOMER.BOOKING_DETAIL(booking._id)}>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </Link>

                    {cancellation.canCancel && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setCancelTarget(booking);
                          setCancelReason("");
                          setCancelError("");
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel booking"
        description={
          cancelTarget
            ? `Are you sure you want to cancel "${cancelTarget.serviceTitle}"?`
            : ""
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>
              Keep Booking
            </Button>
            <Button variant="danger" onClick={handleConfirmCancel}>
              Confirm Cancellation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {cancelTarget && (
            <p className="text-xs text-charcoal bg-warm-white border border-mist rounded-sm px-3 py-2">
              {getCustomerCancellationInfo(cancelTarget).refundNote}
            </p>
          )}
          <Textarea
            label="Reason for cancellation"
            placeholder="e.g. My schedule has changed."
            rows={3}
            required
            value={cancelReason}
            onChange={(e) => {
              setCancelReason(e.target.value);
              if (cancelError) setCancelError("");
            }}
            error={cancelError}
          />
        </div>
      </Modal>
    </div>
  );
}

