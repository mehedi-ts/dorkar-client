"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Modal,
  Skeleton,
  Textarea,
  useToast,
} from "@/components";
import { BOOKING_STATUS } from "@/constants/statuses";
import {
  MAX_REVIEW_COMMENT_LENGTH,
  validateReviewPayload,
} from "@/features/reviews/reviewsApi";
import {
  useCreateReviewMutation,
  useDeleteReviewMutation,
  useUpdateReviewMutation,
} from "@/features/reviews/useReviewQueries";
import { useServiceReviewsQuery } from "@/features/services/useServiceQueries";
import { formatAppointmentDate } from "@/utils/formatDate";

function RatingSelector({ value, onChange, disabled = false }) {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-navy">
        Rating <span className="text-danger">*</span>
      </p>
      <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= value;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              disabled={disabled}
              onClick={() => onChange(star)}
              className={`h-9 w-9 rounded-sm border text-base transition-colors cursor-pointer ${
                active
                  ? "border-gold bg-gold/15 text-navy font-semibold"
                  : "border-mist bg-warm-white text-charcoal/50 hover:border-charcoal/40"
              }`}
            >
              ★
            </button>
          );
        })}
        <span className="ml-2 text-xs text-charcoal">{value} / 5</span>
      </div>
    </div>
  );
}

/**
 * Displays existing customer review or review creation/edit controls
 * for an eligible completed booking.
 */
export function BookingReviewSection({ booking }) {
  const { showToast } = useToast();
  const isCompleted = booking?.bookingStatus === BOOKING_STATUS.COMPLETED;

  const { data: serviceReviewsData, isLoading: isReviewsLoading } =
    useServiceReviewsQuery(
      booking?.serviceId,
      { limit: 50 },
      { enabled: Boolean(isCompleted && booking?.serviceId) }
    );

  const existingReview = (serviceReviewsData?.items ?? []).find(
    (item) => String(item.bookingId) === String(booking?._id)
  );

  const createMutation = useCreateReviewMutation();
  const updateMutation = useUpdateReviewMutation();
  const deleteMutation = useDeleteReviewMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");

  if (!isCompleted) {
    return null;
  }

  const startEditing = () => {
    setRating(existingReview?.rating || 5);
    setComment(existingReview?.comment || "");
    setFormError("");
    setIsEditing(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (createMutation.isPending || updateMutation.isPending) return;

    const validationError = validateReviewPayload({ rating, comment });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError("");

    try {
      if (existingReview) {
        await updateMutation.mutateAsync({
          reviewId: existingReview._id,
          rating,
          comment,
        });
        setIsEditing(false);
        showToast({
          title: "Review updated",
          message: "Your updated review has been saved.",
          tone: "success",
        });
      } else {
        await createMutation.mutateAsync({
          bookingId: booking._id,
          rating,
          comment,
        });
        setComment("");
        setRating(5);
        showToast({
          title: "Review submitted",
          message: "Thank you for sharing your feedback.",
          tone: "success",
        });
      }
    } catch (err) {
      setFormError(
        err?.message || "Unable to save your review. Please try again."
      );
    }
  };

  const handleDelete = async () => {
    if (!existingReview || deleteMutation.isPending) return;
    try {
      await deleteMutation.mutateAsync(existingReview._id);
      setIsDeleteOpen(false);
      setIsEditing(false);
      showToast({
        title: "Review deleted",
        message: "Your review has been removed.",
        tone: "info",
      });
    } catch (err) {
      showToast({
        title: "Delete failed",
        message: err?.message || "Unable to delete this review.",
        tone: "danger",
      });
    }
  };

  return (
    <section
      id="booking-review-section"
      className="bg-surface border border-mist rounded-md p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-mist">
        <div>
          <h2 className="font-display text-lg font-semibold text-navy">
            {existingReview ? "Your Review" : "Leave a Review"}
          </h2>
          <p className="text-xs text-charcoal mt-0.5">
            {booking.priceSnapshot?.serviceTitle || "Completed Service"} ·{" "}
            {formatAppointmentDate(booking.appointmentStart)}
          </p>
        </div>
        <Badge variant="teal">
          {existingReview ? "Submitted" : "Eligible"}
        </Badge>
      </div>

      {isReviewsLoading ? (
        <Skeleton className="h-24 w-full rounded-md" />
      ) : existingReview && !isEditing ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-gold">
              {"★".repeat(existingReview.rating)}
              {"☆".repeat(Math.max(0, 5 - existingReview.rating))}
            </p>
            <span className="text-xs text-charcoal">
              {formatAppointmentDate(existingReview.createdAt)}
            </span>
          </div>

          {existingReview.comment ? (
            <p className="text-sm text-charcoal leading-relaxed">
              {existingReview.comment}
            </p>
          ) : (
            <p className="text-xs text-charcoal/80 italic">
              No written comment provided.
            </p>
          )}

          <div className="pt-2 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={startEditing}>
              Edit Review
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setIsDeleteOpen(true)}
            >
              Delete Review
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="bg-danger-bg border border-danger/25 text-danger text-sm rounded-md px-4 py-3"
            >
              {formError}
            </div>
          )}

          <RatingSelector
            value={rating}
            onChange={setRating}
            disabled={createMutation.isPending || updateMutation.isPending}
          />

          <Textarea
            label="Written review (optional)"
            placeholder="Share your experience with punctuality, quality, and professionalism."
            rows={3}
            maxLength={MAX_REVIEW_COMMENT_LENGTH}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            helperText={`${comment.length} / ${MAX_REVIEW_COMMENT_LENGTH} characters`}
          />

          <div className="flex flex-wrap justify-end gap-2">
            {isEditing && (
              <Button
                type="button"
                variant="outline"
                disabled={updateMutation.isPending}
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              isLoading={createMutation.isPending || updateMutation.isPending}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {existingReview ? "Save Changes" : "Submit Review"}
            </Button>
          </div>
        </form>
      )}

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => !deleteMutation.isPending && setIsDeleteOpen(false)}
        title="Delete review"
        description="Are you sure you want to delete your review? This cannot be undone."
        footer={
          <>
            <Button
              variant="outline"
              disabled={deleteMutation.isPending}
              onClick={() => setIsDeleteOpen(false)}
            >
              Keep Review
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              Delete Review
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal">
          Your rating will also be removed from the provider&apos;s aggregate
          rating.
        </p>
      </Modal>
    </section>
  );
}

