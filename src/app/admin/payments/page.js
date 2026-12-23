"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Badge,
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
import { PAYMENT_STATUS, PAYMENT_STATUS_LABELS } from "@/constants/statuses";
import { validateAdminRefundPayload } from "@/features/admin/adminApi";
import {
  useAdminPaymentDetailQuery,
  useAdminPaymentsQuery,
  useInitiateAdminRefundMutation,
} from "@/features/admin/useAdminQueries";
import {
  majorToMinorUnits,
  minorToMajorString,
} from "@/features/services/servicesParams";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatAppointmentDate } from "@/utils/formatDate";

const PAGE_SIZE = 10;

const PAYMENT_STATUS_OPTIONS = Object.values(PAYMENT_STATUS).map((s) => ({
  value: s,
  label: PAYMENT_STATUS_LABELS[s],
}));

export default function AdminPaymentsPage() {
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [detailPaymentId, setDetailPaymentId] = useState(null);

  const [refundTarget, setRefundTarget] = useState(null);
  const [refundAmountMajor, setRefundAmountMajor] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [refundError, setRefundError] = useState("");

  const { data, isLoading, isError, error, refetch } = useAdminPaymentsQuery({
    status: statusFilter,
    page: currentPage,
    limit: PAGE_SIZE,
  });

  const { data: detailPayment, isLoading: isDetailLoading } =
    useAdminPaymentDetailQuery(detailPaymentId);

  const refundMutation = useInitiateAdminRefundMutation();

  const payments = useMemo(() => data?.items ?? [], [data?.items]);
  const pagination = data?.pagination ?? {
    currentPage,
    limit: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  };

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(
      (p) =>
        p._id.toLowerCase().includes(q) ||
        String(p.bookingId).toLowerCase().includes(q) ||
        (p.checkoutSessionId || "").toLowerCase().includes(q)
    );
  }, [payments, searchQuery]);

  const openRefundModal = (payment) => {
    const remainingMinor = Math.max(
      0,
      (payment.amount || 0) - (payment.refundedAmount || 0)
    );
    setRefundTarget(payment);
    setRefundAmountMajor(minorToMajorString(remainingMinor));
    setRefundReason("");
    setRefundError("");
  };

  const handleConfirmRefund = async () => {
    if (!refundTarget || refundMutation.isPending) return;

    const remainingMinor = Math.max(
      0,
      (refundTarget.amount || 0) - (refundTarget.refundedAmount || 0)
    );
    const amountMinor = majorToMinorUnits(refundAmountMajor);

    const validationError = validateAdminRefundPayload({
      amountMinor,
      remainingMinor,
      reason: refundReason,
    });

    if (validationError) {
      setRefundError(validationError);
      return;
    }

    setRefundError("");
    try {
      await refundMutation.mutateAsync({
        paymentId: refundTarget._id,
        amount: amountMinor,
        reason: refundReason.trim(),
      });
      showToast({
        title: "Refund initiated",
        message:
          "Stripe refund requested. Payment status will update after Stripe webhook confirmation.",
        tone: "info",
      });
      setRefundTarget(null);
    } catch (err) {
      setRefundError(
        err?.message || "Unable to initiate refund. Please try again."
      );
    }
  };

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
          Payment and refund statuses reflect verified Stripe webhook events.
          Initiating a refund does not mark a payment refunded until Stripe
          confirms it.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7">
            <Input
              label="Search current page"
              placeholder="Payment ID, booking ID, or Stripe session ID"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-5">
            <Select
              label="Payment status"
              placeholder="All statuses"
              options={PAYMENT_STATUS_OPTIONS}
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
        <div
          className="space-y-3"
          aria-busy="true"
          aria-label="Loading payments"
        >
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load payments"
          message={error?.message || "Could not fetch platform payments."}
          onRetry={refetch}
        />
      ) : filteredPayments.length === 0 ? (
        <EmptyState
          title="No matching payments"
          description="Try clearing your search or payment status filter."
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
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Booking</th>
                    <th className="py-3 px-4">Amount / Refunded</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist text-sm">
                  {filteredPayments.map((p) => {
                    const remainingMinor = Math.max(
                      0,
                      (p.amount || 0) - (p.refundedAmount || 0)
                    );
                    const canRefund =
                      p.status === PAYMENT_STATUS.PAID &&
                      p.refundStatus !== "pending" &&
                      remainingMinor > 0;

                    return (
                      <tr key={p._id} className="hover:bg-warm-white/60">
                        <td className="py-3.5 px-4">
                          <p className="font-mono text-xs font-semibold text-navy">
                            #{p._id.slice(-8).toUpperCase()}
                          </p>
                          <p className="text-xs text-charcoal">{p.gateway}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <Link
                            href={ROUTES.ADMIN.BOOKING_DETAIL(p.bookingId)}
                            className="font-mono text-xs font-medium text-teal hover:underline"
                          >
                            #{String(p.bookingId).slice(-8).toUpperCase()}
                          </Link>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-navy">
                            {formatCurrency(p.amount, p.currency)}
                          </p>
                          {(p.refundedAmount || 0) > 0 && (
                            <p className="text-xs text-charcoal">
                              Refunded:{" "}
                              {formatCurrency(p.refundedAmount, p.currency)}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 space-y-1">
                          <div>
                            <BookingStatusBadge
                              status={p.status}
                              type="payment"
                            />
                          </div>
                          {p.refundStatus && p.refundStatus !== "none" && (
                            <div>
                              <Badge
                                variant={
                                  p.refundStatus === "failed"
                                    ? "danger"
                                    : p.refundStatus === "pending"
                                      ? "warning"
                                      : "teal"
                                }
                              >
                                Refund: {p.refundStatus}
                              </Badge>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-charcoal">
                          {formatAppointmentDate(p.paidAt || p.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDetailPaymentId(p._id)}
                            >
                              Inspect
                            </Button>
                            {canRefund && (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => openRefundModal(p)}
                              >
                                Refund
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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

      <Modal
        isOpen={Boolean(detailPaymentId)}
        onClose={() => setDetailPaymentId(null)}
        title="Payment details"
        description={
          detailPayment ? `Payment ID: ${detailPayment._id}` : "Loading..."
        }
        footer={
          <Button variant="primary" onClick={() => setDetailPaymentId(null)}>
            Close
          </Button>
        }
      >
        {isDetailLoading ? (
          <Skeleton className="h-32 w-full rounded-md" />
        ) : detailPayment ? (
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-charcoal">Status</dt>
              <dd>
                <BookingStatusBadge
                  status={detailPayment.status}
                  type="payment"
                />
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-charcoal">Amount</dt>
              <dd className="font-semibold text-navy">
                {formatCurrency(detailPayment.amount, detailPayment.currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-charcoal">Refunded amount</dt>
              <dd className="font-medium text-navy">
                {formatCurrency(
                  detailPayment.refundedAmount || 0,
                  detailPayment.currency
                )}
              </dd>
            </div>
            {detailPayment.refundStatus && (
              <div className="flex justify-between gap-4">
                <dt className="text-charcoal">Refund status</dt>
                <dd className="font-medium text-navy">
                  {detailPayment.refundStatus}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-charcoal">Checkout session</dt>
              <dd className="font-mono text-xs text-navy break-all">
                {detailPayment.checkoutSessionId || "—"}
              </dd>
            </div>
            {detailPayment.refundReviewRequired && (
              <div className="p-2.5 rounded-sm bg-danger-bg border border-danger/25 text-xs text-danger">
                Manual admin review required for refund reconciliation.
              </div>
            )}
          </dl>
        ) : (
          <p className="text-sm text-charcoal">Payment details unavailable.</p>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(refundTarget)}
        onClose={() => !refundMutation.isPending && setRefundTarget(null)}
        title="Initiate Stripe refund"
        description={
          refundTarget
            ? `Remaining refundable: ${formatCurrency(
                Math.max(
                  0,
                  (refundTarget.amount || 0) -
                    (refundTarget.refundedAmount || 0)
                ),
                refundTarget.currency
              )}`
            : ""
        }
        footer={
          <>
            <Button
              variant="outline"
              disabled={refundMutation.isPending}
              onClick={() => setRefundTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={refundMutation.isPending}
              disabled={refundMutation.isPending}
              onClick={handleConfirmRefund}
            >
              Confirm Refund
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {refundError && (
            <div
              role="alert"
              className="bg-danger-bg border border-danger/25 text-danger text-xs rounded-sm px-3 py-2"
            >
              {refundError}
            </div>
          )}

          <Input
            label={`Refund amount (${refundTarget?.currency || "BDT"})`}
            type="text"
            inputMode="decimal"
            required
            value={refundAmountMajor}
            onChange={(e) => setRefundAmountMajor(e.target.value)}
            helperText="Enter full or partial refund amount in major units."
          />

          <Textarea
            label="Refund reason"
            placeholder="e.g. Approved cancellation or manual dispute resolution"
            rows={3}
            required
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
