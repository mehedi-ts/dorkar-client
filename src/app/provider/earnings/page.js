"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Skeleton,
  StatCard,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { useProviderEarningsQuery } from "@/features/dashboards/useDashboardQueries";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatAppointmentDate } from "@/utils/formatDate";

function EarningsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading earnings">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-md" />
        ))}
      </div>
      <Skeleton className="h-64 w-full rounded-md" />
    </div>
  );
}

export default function ProviderEarningsPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } =
    useProviderEarningsQuery({
      startDate,
      endDate,
      page,
      limit: 10,
    });

  const summary = data?.summary ?? {};
  const byCurrency = data?.byCurrency ?? [];
  const earningsByMonth = data?.earningsByMonth ?? [];
  const items = data?.items ?? [];
  const pagination = data?.pagination;
  const primaryCurrency = summary.currency || "BDT";

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          Earnings &amp; Payment History
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          Financial summary
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          {summary.commissionPolicyNote ||
            "Reflects completed bookings with confirmed payments minus confirmed refunds, grouped by currency."}
        </p>

        {isLoading ? (
          <div className="mt-5">
            <EarningsSkeleton />
          </div>
        ) : isError ? (
          <div className="mt-5">
            <ErrorState
              title="Unable to load earnings summary"
              message={
                error?.message ||
                "Please ensure you are signed in as a provider and check your date filters."
              }
              onRetry={refetch}
            />
          </div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Completed Jobs"
                value={summary.completedBookingsCount ?? 0}
                subtitle="Paid or refunded completed bookings"
                accent="navy"
              />
              <StatCard
                label="Gross Collected"
                value={formatCurrency(
                  summary.totalCollectedAmount ?? 0,
                  primaryCurrency
                )}
                subtitle={`Primary currency (${primaryCurrency})`}
                accent="teal"
              />
              <StatCard
                label="Total Refunded"
                value={formatCurrency(
                  summary.totalRefundedAmount ?? 0,
                  primaryCurrency
                )}
                subtitle="Confirmed refunds"
                accent="gold"
              />
              <StatCard
                label="Net After Refunds"
                value={formatCurrency(
                  summary.netCollectedAfterRefunds ?? 0,
                  primaryCurrency
                )}
                subtitle="Before any platform fee policy"
                accent="teal"
              />
            </div>

            {byCurrency.length > 1 && (
              <div className="mt-5 pt-4 border-t border-mist">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal mb-3">
                  Currency breakdown
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {byCurrency.map((group) => (
                    <div
                      key={group.currency}
                      className="border border-mist rounded-md p-3 text-xs space-y-1 bg-warm-white/40"
                    >
                      <div className="font-semibold text-navy">
                        {group.currency} · {group.completedBookingsCount}{" "}
                        completed
                      </div>
                      <div className="text-charcoal">
                        Collected:{" "}
                        <strong className="text-navy">
                          {formatCurrency(
                            group.totalCollectedAmount,
                            group.currency
                          )}
                        </strong>
                      </div>
                      <div className="text-charcoal">
                        Refunded:{" "}
                        <strong className="text-navy">
                          {formatCurrency(
                            group.totalRefundedAmount,
                            group.currency
                          )}
                        </strong>
                      </div>
                      <div className="text-charcoal">
                        Net:{" "}
                        <strong className="text-teal">
                          {formatCurrency(
                            group.netCollectedAfterRefunds,
                            group.currency
                          )}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {!isLoading && !isError && (
        <>
          {earningsByMonth.length > 0 && (
            <section className="bg-surface border border-mist rounded-md p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-navy">
                Monthly summary
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-mist text-xs uppercase tracking-wider text-charcoal">
                      <th className="py-2 pr-4 font-medium">Month</th>
                      <th className="py-2 pr-4 font-medium">Currency</th>
                      <th className="py-2 pr-4 font-medium">Completed</th>
                      <th className="py-2 pr-4 font-medium text-right">
                        Collected
                      </th>
                      <th className="py-2 pr-4 font-medium text-right">
                        Refunded
                      </th>
                      <th className="py-2 font-medium text-right">
                        Net After Refunds
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mist">
                    {earningsByMonth.map((row) => (
                      <tr key={`${row.month}-${row.currency}`}>
                        <td className="py-2.5 pr-4 font-medium text-navy">
                          {row.month}
                        </td>
                        <td className="py-2.5 pr-4 text-charcoal">
                          {row.currency}
                        </td>
                        <td className="py-2.5 pr-4 text-charcoal">
                          {row.completedBookingsCount}
                        </td>
                        <td className="py-2.5 pr-4 text-right text-navy">
                          {formatCurrency(
                            row.totalCollectedAmount,
                            row.currency
                          )}
                        </td>
                        <td className="py-2.5 pr-4 text-right text-charcoal">
                          {formatCurrency(row.totalRefundedAmount, row.currency)}
                        </td>
                        <td className="py-2.5 text-right font-semibold text-teal">
                          {formatCurrency(
                            row.netCollectedAfterRefunds,
                            row.currency
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section className="bg-surface border border-mist rounded-md p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-mist">
              <div>
                <h2 className="font-display text-lg font-semibold text-navy">
                  Completed booking records
                </h2>
                <p className="text-xs text-charcoal mt-0.5">
                  Filter by completion date (UTC).
                </p>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <Input
                  label="From"
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setPage(1);
                  }}
                />
                <Input
                  label="To"
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setPage(1);
                  }}
                />
                {(startDate || endDate) && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-10"
                    onClick={() => {
                      setStartDate("");
                      setEndDate("");
                      setPage(1);
                    }}
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>

            {items.length === 0 ? (
              <EmptyState
                title="No completed payment records found"
                description="Completed paid bookings matching your date range will appear here."
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-mist text-xs uppercase tracking-wider text-charcoal">
                        <th className="py-2.5 pr-4 font-medium">Booking Ref</th>
                        <th className="py-2.5 pr-4 font-medium">Service</th>
                        <th className="py-2.5 pr-4 font-medium">Completed</th>
                        <th className="py-2.5 pr-4 font-medium">
                          Booking Status
                        </th>
                        <th className="py-2.5 pr-4 font-medium">
                          Payment Status
                        </th>
                        <th className="py-2.5 text-right font-medium">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-mist">
                      {items.map((record) => (
                        <tr
                          key={record.bookingId}
                          className="hover:bg-warm-white/60"
                        >
                          <td className="py-3 pr-4 font-mono text-xs text-navy">
                            <Link
                              href={ROUTES.PROVIDER.BOOKING_DETAIL(
                                record.bookingId
                              )}
                              className="text-teal hover:underline"
                            >
                              #{String(record.bookingId).slice(-6).toUpperCase()}
                            </Link>
                          </td>
                          <td className="py-3 pr-4 font-medium text-navy">
                            {record.serviceTitle}
                          </td>
                          <td className="py-3 pr-4 text-charcoal whitespace-nowrap">
                            {formatAppointmentDate(
                              record.completedAt || record.appointmentStart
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
                            {formatCurrency(record.amount, record.currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {pagination && pagination.totalPages > 1 && (
                  <Pagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    onPageChange={setPage}
                  />
                )}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
