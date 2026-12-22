"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Badge,
  BookingStatusBadge,
  Button,
  EmptyState,
  Input,
  Modal,
  Select,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { PAYMENT_STATUS, PAYMENT_STATUS_LABELS } from "@/constants/statuses";
import { mockBookings, mockPayments, mockUsers } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatAppointmentDate } from "@/utils/formatDate";

const PAYMENT_STATUS_OPTIONS = Object.values(PAYMENT_STATUS).map((s) => ({
  value: s,
  label: PAYMENT_STATUS_LABELS[s],
}));

export default function AdminPaymentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [detailTarget, setDetailTarget] = useState(null);

  const enrichedPayments = useMemo(
    () =>
      mockPayments.map((p) => {
        const customer = mockUsers.find((u) => u._id === p.customerId);
        const booking = mockBookings.find((b) => b._id === p.bookingId);
        return {
          ...p,
          customerName: customer?.name || "Customer",
          serviceTitle: booking?.priceSnapshot?.serviceTitle || "Service",
          bookingStatus: booking?.bookingStatus || null,
        };
      }),
    []
  );

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedPayments.filter((p) => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (dateFilter && (p.createdAt || "").slice(0, 10) !== dateFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p._id.toLowerCase().includes(q) ||
        p.bookingId.toLowerCase().includes(q) ||
        (p.checkoutSessionId || "").toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q)
      );
    });
  }, [enrichedPayments, searchQuery, statusFilter, dateFilter]);

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          Payment Ledger
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          Platform payments
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          Read-only audit ledger. Payment and refund statuses update only upon
          verified Stripe webhook events.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <Input
              label="Search payments"
              placeholder="Payment ID, booking ID, session ID, or customer"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Payment status"
              placeholder="All statuses"
              options={PAYMENT_STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
          <div className="sm:col-span-3">
            <Input
              label="Date"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredPayments.length === 0 ? (
        <EmptyState
          title="No matching payments"
          description="Try resetting your search, status, or date filters."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("");
                setDateFilter("");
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
                  <th className="py-2.5 pr-4 font-medium">Payment Ref</th>
                  <th className="py-2.5 pr-4 font-medium">Booking</th>
                  <th className="py-2.5 pr-4 font-medium">Gateway</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 pr-4 text-right font-medium">Amount</th>
                  <th className="py-2.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {filteredPayments.map((p) => (
                  <tr key={p._id} className="hover:bg-warm-white/60">
                    <td className="py-3.5 pr-4">
                      <p className="font-mono text-xs font-medium text-navy">
                        #{p._id.slice(-6).toUpperCase()}
                      </p>
                      <p className="text-xs text-charcoal">
                        {formatAppointmentDate(p.paidAt || p.createdAt)}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <Link
                        href={ROUTES.ADMIN.BOOKING_DETAIL(p.bookingId)}
                        className="font-medium text-teal hover:underline"
                      >
                        {p.serviceTitle}
                      </Link>
                      <p className="text-xs text-charcoal">{p.customerName}</p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge variant="neutral">
                        {p.gateway?.toUpperCase()} · {p.currency}
                      </Badge>
                    </td>
                    <td className="py-3.5 pr-4">
                      <BookingStatusBadge status={p.status} type="payment" />
                    </td>
                    <td className="py-3.5 pr-4 text-right font-semibold text-navy whitespace-nowrap">
                      {formatCurrency(p.amount, p.currency)}
                    </td>
                    <td className="py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDetailTarget(p)}
                      >
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="Payment record details"
        description={
          detailTarget ? `Transaction #${detailTarget._id.slice(-6).toUpperCase()}` : ""
        }
        footer={
          <Button variant="outline" onClick={() => setDetailTarget(null)}>
            Close
          </Button>
        }
      >
        {detailTarget && (
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-charcoal">Payment ID</dt>
              <dd className="font-mono text-xs text-navy">{detailTarget._id}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-charcoal">Booking ID</dt>
              <dd className="font-mono text-xs text-navy">
                {detailTarget.bookingId}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-charcoal">Customer</dt>
              <dd className="font-medium text-navy">
                {detailTarget.customerName}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-charcoal">Amount</dt>
              <dd className="font-semibold text-navy">
                {formatCurrency(detailTarget.amount, detailTarget.currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-charcoal">Gateway</dt>
              <dd className="text-navy">{detailTarget.gateway}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-charcoal">Payment Status</dt>
              <dd>
                <BookingStatusBadge
                  status={detailTarget.status}
                  type="payment"
                />
              </dd>
            </div>
            {detailTarget.checkoutSessionId && (
              <div className="flex justify-between">
                <dt className="text-charcoal">Checkout Session</dt>
                <dd className="font-mono text-xs text-navy">
                  {detailTarget.checkoutSessionId}
                </dd>
              </div>
            )}
            {detailTarget.refundReason && (
              <div className="pt-2 border-t border-mist">
                <dt className="text-xs text-charcoal">Refund Note</dt>
                <dd className="text-navy mt-0.5">{detailTarget.refundReason}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>
    </div>
  );
}

