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
  Skeleton,
  Textarea,
  useToast,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS } from "@/constants/statuses";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import {
  formatProviderBooking,
  getProviderBookingActions,
} from "@/features/bookings/providerBookings";
import {
  useApproveBookingMutation,
  useCompleteBookingMutation,
  useDeclineBookingMutation,
  useProviderBookingsQuery,
} from "@/features/bookings/useBookingQueries";

const PAGE_SIZE = 10;

const BOOKING_TABS = [
  { id: "all", label: "All" },
  { id: BOOKING_STATUS.PENDING_APPROVAL, label: "Pending" },
  { id: BOOKING_STATUS.APPROVED, label: "Approved" },
  { id: BOOKING_STATUS.COMPLETED, label: "Completed" },
  { id: BOOKING_STATUS.DECLINED, label: "Declined" },
];

export default function ProviderBookingsPage() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeMutationId, setActiveMutationId] = useState(null);
  const [declineTarget, setDeclineTarget] = useState(null);
  const [declineReason, setDeclineReason] = useState("");
  const [declineError, setDeclineError] = useState("");

  const { data, isLoading, isError, error, refetch } = useProviderBookingsQuery(
    {
      status: activeTab === "all" ? "" : activeTab,
      page: currentPage,
      limit: PAGE_SIZE,
    }
  );

  const approveMutation = useApproveBookingMutation();
  const declineMutation = useDeclineBookingMutation();
  const completeMutation = useCompleteBookingMutation();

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
      (booking) =>
        booking.serviceTitle.toLowerCase().includes(q) ||
        (booking.address?.area || "").toLowerCase().includes(q) ||
        booking._id.toLowerCase().includes(q)
    );
  }, [bookings, searchQuery]);

  const isMutating =
    approveMutation.isPending ||
    declineMutation.isPending ||
    completeMutation.isPending;

  const handleApprove = async (booking) => {
    if (isMutating) return;
    setActiveMutationId(booking._id);
    try {
      await approveMutation.mutateAsync(booking._id);
      showToast({
        title: "Booking approved",
        message: `${booking.serviceTitle} is now approved.`,
        tone: "success",
      });
    } catch (err) {
      showToast({
        title: "Approval failed",
        message: err?.message || "Unable to approve this booking.",
        tone: "danger",
      });
    } finally {
      setActiveMutationId(null);
    }
  };

  const handleComplete = async (booking) => {
    if (isMutating) return;
    setActiveMutationId(booking._id);
    try {
      await completeMutation.mutateAsync(booking._id);
      showToast({
        title: "Job marked completed",
        message: `${booking.serviceTitle} has been marked as completed.`,
        tone: "success",
      });
    } catch (err) {
      showToast({
        title: "Completion failed",
        message: err?.message || "Unable to complete this booking.",
        tone: "danger",
      });
    } finally {
      setActiveMutationId(null);
    }
  };

  const handleConfirmDecline = async () => {
    if (!declineTarget || isMutating) return;
    const trimmed = declineReason.trim();
    if (trimmed.length > 500) {
      setDeclineError("Reason cannot exceed 500 characters.");
      return;
    }

    try {
      await declineMutation.mutateAsync({
        bookingId: declineTarget._id,
        reason: trimmed || undefined,
      });
      showToast({
        title: "Booking declined",
        message: `${declineTarget.serviceTitle} has been declined.`,
        tone: "info",
      });
      setDeclineTarget(null);
      setDeclineReason("");
      setDeclineError("");
    } catch (err) {
      setDeclineError(err?.message || "Unable to decline this booking.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              Incoming Requests
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-navy">
              Provider bookings
            </h1>
            <p className="mt-1 text-xs text-charcoal">
              Approve paid booking requests, decline unavailable slots, and mark
              completed appointments.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {BOOKING_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-sm text-xs font-medium border transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-navy text-white border-navy"
                    : "bg-warm-white text-charcoal border-mist hover:border-charcoal/40"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full lg:w-72">
            <Input
              label="Search current page"
              placeholder="Search service, area, or ID"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading bookings">
          <Skeleton className="h-32 w-full rounded-md" />
          <Skeleton className="h-32 w-full rounded-md" />
          <Skeleton className="h-32 w-full rounded-md" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load bookings"
          description={error?.message || "Could not fetch provider bookings."}
          onRetry={refetch}
        />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          title="No matching bookings"
          description="No bookings match the selected status tab or search term."
          action={
            activeTab !== "all" || searchQuery ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveTab("all");
                  setSearchQuery("");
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
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const actions = getProviderBookingActions(booking);
              const isRowBusy = isMutating && activeMutationId === booking._id;

              return (
                <article
                  key={booking._id}
                  className="bg-surface border border-mist rounded-md p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-navy">
                        <Link
                          href={ROUTES.PROVIDER.BOOKING_DETAIL(booking._id)}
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
                      · Area: {booking.address?.area || "Dhaka"} ·{" "}
                      <span className="font-mono">
                        #{booking._id.slice(-6).toUpperCase()}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                    <span className="text-base font-semibold text-navy">
                      {formatCurrency(
                        booking.priceSnapshot?.amount,
                        booking.priceSnapshot?.currency
                      )}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={ROUTES.PROVIDER.BOOKING_DETAIL(booking._id)}>
                        <Button variant="outline" size="sm">
                          Details
                        </Button>
                      </Link>

                      {actions.canApprove && (
                        <Button
                          variant="secondary"
                          size="sm"
                          isLoading={isRowBusy && approveMutation.isPending}
                          disabled={isMutating}
                          onClick={() => handleApprove(booking)}
                        >
                          Approve
                        </Button>
                      )}

                      {actions.canDecline && (
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={isMutating}
                          onClick={() => {
                            setDeclineTarget(booking);
                            setDeclineReason("");
                            setDeclineError("");
                          }}
                        >
                          Decline
                        </Button>
                      )}

                      {actions.canComplete && (
                        <Button
                          variant="primary"
                          size="sm"
                          isLoading={isRowBusy && completeMutation.isPending}
                          disabled={isMutating}
                          onClick={() => handleComplete(booking)}
                        >
                          Mark Completed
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
        isOpen={Boolean(declineTarget)}
        onClose={() => !declineMutation.isPending && setDeclineTarget(null)}
        title="Decline booking request"
        description={
          declineTarget
            ? `Decline "${declineTarget.serviceTitle}"?`
            : ""
        }
        footer={
          <>
            <Button
              variant="outline"
              disabled={declineMutation.isPending}
              onClick={() => setDeclineTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={declineMutation.isPending}
              disabled={declineMutation.isPending}
              onClick={handleConfirmDecline}
            >
              Confirm Decline
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-charcoal bg-warm-white border border-mist rounded-sm px-3 py-2">
            If the customer has already paid, declining triggers automatic
            full-refund initiation. Refund status updates once Stripe confirms
            the refund.
          </p>
          <Textarea
            label="Reason for declining (optional)"
            placeholder="e.g. Unavailable during that time window."
            rows={3}
            value={declineReason}
            onChange={(e) => {
              setDeclineReason(e.target.value);
              if (declineError) setDeclineError("");
            }}
            error={declineError}
          />
        </div>
      </Modal>
    </div>
  );
}
