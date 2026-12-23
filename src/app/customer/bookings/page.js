"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  Textarea,
  useToast,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS, BOOKING_STATUS_LABELS } from "@/constants/statuses";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import {
  formatCustomerBooking,
  getCustomerCancellationInfo,
} from "@/features/bookings/customerBookings";
import {
  useCancelCustomerBookingMutation,
  useCustomerBookingsQuery,
} from "@/features/bookings/useBookingQueries";
import { useCreateCheckoutSessionMutation } from "@/features/payments/usePaymentQueries";

const PAGE_SIZE = 10;

const STATUS_OPTIONS = Object.values(BOOKING_STATUS).map((status) => ({
  value: status,
  label: BOOKING_STATUS_LABELS[status],
}));

export default function CustomerBookingsPage() {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [payingBookingId, setPayingBookingId] = useState(null);

  const { data, isLoading, isError, error, refetch } = useCustomerBookingsQuery(
    {
      status: statusFilter,
      page: currentPage,
      limit: PAGE_SIZE,
    }
  );

  const cancelMutation = useCancelCustomerBookingMutation();
  const checkoutMutation = useCreateCheckoutSessionMutation();

  const bookings = useMemo(
    () => (data?.items ?? []).map(formatCustomerBooking),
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
      (booking) =>
        booking.serviceTitle.toLowerCase().includes(q) ||
        booking._id.toLowerCase().includes(q)
    );
  }, [bookings, searchQuery]);

  const handlePayNow = async (bookingId) => {
    if (checkoutMutation.isPending) return;
    setPayingBookingId(bookingId);
    try {
      const { checkoutUrl } = await checkoutMutation.mutateAsync(bookingId);
      if (!checkoutUrl) {
        throw new Error("Stripe Checkout URL was not returned.");
      }
      window.location.assign(checkoutUrl);
    } catch (err) {
      setPayingBookingId(null);
      showToast({
        title: "Payment initialization failed",
        message: err?.message || "Unable to start Stripe Checkout.",
        tone: "danger",
      });
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancelMutation.isPending) return;
    const trimmed = cancelReason.trim();
    if (trimmed.length < 3) {
      setCancelError("Please provide a brief reason (at least 3 characters).");
      return;
    }

    try {
      await cancelMutation.mutateAsync({
        bookingId: cancelTarget._id,
        reason: trimmed,
      });
      showToast({
        title: "Booking cancelled",
        message: `${cancelTarget.serviceTitle} has been cancelled.`,
        tone: "info",
      });
      setCancelTarget(null);
      setCancelReason("");
      setCancelError("");
    } catch (err) {
      setCancelError(err?.message || "Unable to cancel this booking.");
    }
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
              label="Search current page"
              placeholder="Search by service title or booking ID"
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
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading bookings">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-md" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load bookings"
          description={error?.message || "Could not fetch your bookings."}
          onRetry={refetch}
        />
      ) : filteredBookings.length === 0 ? (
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
                  setCurrentPage(1);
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
        <>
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

                    <div className="flex flex-wrap items-center gap-2">
                      {booking.bookingStatus ===
                        BOOKING_STATUS.PENDING_PAYMENT && (
                        <Button
                          variant="secondary"
                          size="sm"
                          isLoading={
                            checkoutMutation.isPending &&
                            payingBookingId === booking._id
                          }
                          disabled={checkoutMutation.isPending}
                          onClick={() => handlePayNow(booking._id)}
                        >
                          Pay Now
                        </Button>
                      )}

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

          <Pagination
            currentPage={pagination.currentPage || currentPage}
            totalPages={Math.max(1, pagination.totalPages || 1)}
            totalItems={pagination.totalItems || 0}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => !cancelMutation.isPending && setCancelTarget(null)}
        title="Cancel booking"
        description={
          cancelTarget
            ? `Are you sure you want to cancel "${cancelTarget.serviceTitle}"?`
            : ""
        }
        footer={
          <>
            <Button
              variant="outline"
              disabled={cancelMutation.isPending}
              onClick={() => setCancelTarget(null)}
            >
              Keep Booking
            </Button>
            <Button
              variant="danger"
              isLoading={cancelMutation.isPending}
              disabled={cancelMutation.isPending}
              onClick={handleConfirmCancel}
            >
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
