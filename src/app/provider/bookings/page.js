"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  Input,
  Modal,
  Textarea,
  useToast,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS } from "@/constants/statuses";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { mockBookings } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import {
  enrichProviderBooking,
  getProviderBookingActions,
} from "@/features/bookings/providerBookings";

const BOOKING_TABS = [
  { id: "all", label: "All" },
  { id: BOOKING_STATUS.PENDING_APPROVAL, label: "Pending" },
  { id: BOOKING_STATUS.APPROVED, label: "Approved" },
  { id: BOOKING_STATUS.COMPLETED, label: "Completed" },
  { id: BOOKING_STATUS.DECLINED, label: "Declined" },
];

export default function ProviderBookingsPage() {
  const { user } = useMockAuth();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState(() =>
    mockBookings
      .filter((b) => !user?._id || b.providerId === user._id)
      .map(enrichProviderBooking)
  );
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [declineTarget, setDeclineTarget] = useState(null);
  const [declineReason, setDeclineReason] = useState("");
  const [declineError, setDeclineError] = useState("");

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (activeTab !== "all" && booking.bookingStatus !== activeTab) {
        return false;
      }
      if (!q) return true;
      return (
        booking.serviceTitle.toLowerCase().includes(q) ||
        booking.customerName.toLowerCase().includes(q) ||
        (booking.address?.area || "").toLowerCase().includes(q) ||
        booking._id.toLowerCase().includes(q)
      );
    });
  }, [bookings, activeTab, searchQuery]);

  const handleApprove = (booking) => {
    const actions = getProviderBookingActions(booking);
    if (!actions.canApprove) return;

    setBookings((prev) =>
      prev.map((item) =>
        item._id === booking._id
          ? {
              ...item,
              bookingStatus: BOOKING_STATUS.APPROVED,
              approvedAt: new Date().toISOString(),
            }
          : item
      )
    );

    showToast({
      title: "Booking approved (Mock)",
      message: `${booking.serviceTitle} for ${booking.customerName} is now approved.`,
      tone: "success",
    });
  };

  const handleConfirmDecline = () => {
    if (!declineTarget) return;
    if (!declineReason.trim()) {
      setDeclineError("Please provide a reason for declining this request.");
      return;
    }

    setBookings((prev) =>
      prev.map((item) =>
        item._id === declineTarget._id
          ? {
              ...item,
              bookingStatus: BOOKING_STATUS.DECLINED,
              declineReason: declineReason.trim(),
              declinedAt: new Date().toISOString(),
            }
          : item
      )
    );

    showToast({
      title: "Booking declined (Mock)",
      message: `${declineTarget.serviceTitle} was declined. Refund confirmation is handled separately via Stripe.`,
      tone: "info",
    });

    setDeclineTarget(null);
    setDeclineReason("");
    setDeclineError("");
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          Booking Management
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          Assigned bookings
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          Accept or decline paid requests, and track scheduled appointments.
        </p>

        <div className="mt-5">
          <Input
            label="Search bookings"
            placeholder="Search by customer, service, area, or booking ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter bookings by status"
          className="mt-5 flex gap-2 overflow-x-auto border-b border-mist"
        >
          {BOOKING_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? "border-navy text-navy"
                  : "border-transparent text-charcoal hover:text-navy"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <EmptyState
          title="No matching bookings"
          description="No assigned bookings match your selected status tab or search query."
          action={
            activeTab !== "all" || searchQuery ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveTab("all");
                  setSearchQuery("");
                }}
              >
                Reset filters
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const actions = getProviderBookingActions(booking);

            return (
              <article
                key={booking._id}
                className="bg-surface border border-mist rounded-md p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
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

                  <p className="text-sm text-charcoal">
                    Customer:{" "}
                    <span className="font-medium text-navy">
                      {booking.customerName}
                    </span>{" "}
                    · Area: {booking.address?.area || "Dhaka"}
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

                  <div className="flex flex-wrap items-center gap-2">
                    {actions.canApprove && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleApprove(booking)}
                      >
                        Accept
                      </Button>
                    )}

                    {actions.canDecline && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setDeclineTarget(booking);
                          setDeclineReason("");
                          setDeclineError("");
                        }}
                      >
                        Decline
                      </Button>
                    )}

                    <Link href={ROUTES.PROVIDER.BOOKING_DETAIL(booking._id)}>
                      <Button variant="outline" size="sm">
                        Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(declineTarget)}
        onClose={() => setDeclineTarget(null)}
        title="Decline booking request"
        description={
          declineTarget
            ? `Decline "${declineTarget.serviceTitle}" for ${declineTarget.customerName}?`
            : ""
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setDeclineTarget(null)}>
              Back
            </Button>
            <Button variant="danger" onClick={handleConfirmDecline}>
              Confirm Decline
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-charcoal bg-warm-white border border-mist rounded-sm px-3 py-2">
            Declining a paid booking releases the slot and initiates the refund
            workflow. Payment status remains separate until refund confirmation.
          </p>
          <Textarea
            label="Reason for declining"
            placeholder="e.g. Unavailable at this appointment time."
            rows={3}
            required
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

