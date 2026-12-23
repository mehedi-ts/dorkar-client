"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Modal,
  Pagination,
  Select,
  Skeleton,
  useToast,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import {
  useAdminReviewsQuery,
  useDeleteAdminReviewMutation,
} from "@/features/admin/useAdminQueries";
import { formatAppointmentDate } from "@/utils/formatDate";

const PAGE_SIZE = 10;

const RATING_OPTIONS = [
  { value: "5", label: "5 Stars" },
  { value: "4", label: "4 Stars" },
  { value: "3", label: "3 Stars" },
  { value: "2", label: "2 Stars" },
  { value: "1", label: "1 Star" },
];

export default function AdminReviewsPage() {
  const { showToast } = useToast();

  const [ratingFilter, setRatingFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading, isError, error, refetch } = useAdminReviewsQuery({
    rating: ratingFilter,
    page: currentPage,
    limit: PAGE_SIZE,
  });

  const deleteMutation = useDeleteAdminReviewMutation();

  const reviews = data?.items ?? [];
  const pagination = data?.pagination ?? {
    currentPage,
    limit: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleteMutation.isPending) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget._id);
      showToast({
        title: "Review deleted",
        message: "The review has been removed and provider rating recalculated.",
        tone: "info",
      });
      setDeleteTarget(null);
    } catch (err) {
      showToast({
        title: "Delete failed",
        message: err?.message || "Unable to delete this review.",
        tone: "danger",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          Review Moderation
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          Platform reviews
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          Inspect customer reviews and remove policy-violating reviews when
          necessary.
        </p>

        <div className="mt-5 max-w-xs">
          <Select
            label="Filter by rating"
            placeholder="All ratings"
            options={RATING_OPTIONS}
            value={ratingFilter}
            onChange={(e) => {
              setRatingFilter(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      {isLoading ? (
        <div
          className="space-y-3"
          aria-busy="true"
          aria-label="Loading reviews"
        >
          <Skeleton className="h-24 w-full rounded-md" />
          <Skeleton className="h-24 w-full rounded-md" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load reviews"
          message={error?.message || "Could not fetch platform reviews."}
          onRetry={refetch}
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews found"
          description="No customer reviews match the selected filter."
          action={
            ratingFilter ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setRatingFilter("");
                  setCurrentPage(1);
                }}
              >
                Reset filter
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="bg-surface border border-mist rounded-md p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(Math.max(0, 5 - review.rating))}
                    </Badge>
                    <span className="text-sm font-semibold text-navy">
                      {review.customer?.name || "Customer"}
                    </span>
                    <span className="text-xs text-charcoal">
                      {formatAppointmentDate(review.createdAt)}
                    </span>
                  </div>

                  <p className="text-sm text-charcoal">
                    {review.comment || (
                      <span className="italic text-charcoal/75">
                        No written comment
                      </span>
                    )}
                  </p>

                  <p className="text-xs text-charcoal">
                    Booking:{" "}
                    <Link
                      href={ROUTES.ADMIN.BOOKING_DETAIL(review.bookingId)}
                      className="font-mono text-teal hover:underline"
                    >
                      #{String(review.bookingId).slice(-8).toUpperCase()}
                    </Link>{" "}
                    · Provider:{" "}
                    <Link
                      href={ROUTES.ADMIN.USER_DETAIL(review.providerId)}
                      className="font-mono text-teal hover:underline"
                    >
                      #{String(review.providerId).slice(-8).toUpperCase()}
                    </Link>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDetailTarget(review)}
                  >
                    Details
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(review)}
                  >
                    Delete
                  </Button>
                </div>
              </article>
            ))}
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
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="Review details"
        description={detailTarget ? `Review ID: ${detailTarget._id}` : ""}
        footer={
          <Button variant="primary" onClick={() => setDetailTarget(null)}>
            Close
          </Button>
        }
      >
        {detailTarget && (
          <div className="space-y-3 text-sm text-charcoal">
            <p>
              <strong className="text-navy">Rating:</strong>{" "}
              {detailTarget.rating} / 5
            </p>
            <p>
              <strong className="text-navy">Customer:</strong>{" "}
              {detailTarget.customer?.name || String(detailTarget.customerId)}
            </p>
            <p>
              <strong className="text-navy">Comment:</strong>{" "}
              {detailTarget.comment || "—"}
            </p>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleteMutation.isPending && setDeleteTarget(null)}
        title="Delete review"
        description="Are you sure you want to permanently delete this review?"
        footer={
          <>
            <Button
              variant="outline"
              disabled={deleteMutation.isPending}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              disabled={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              Delete Review
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal">
          Deleting this review also recalculates the provider&apos;s aggregate
          rating and review count.
        </p>
      </Modal>
    </div>
  );
}

