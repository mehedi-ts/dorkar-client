import { apiClient } from "@/lib/apiClient";

export const MAX_REVIEW_COMMENT_LENGTH = 1000;

/**
 * Validates review rating and optional comment client-side before submission.
 */
export function validateReviewPayload({ rating, comment = "" }) {
  const parsedRating = Number(rating);
  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    return "Rating must be an integer between 1 and 5.";
  }

  if (typeof comment === "string" && comment.trim().length > MAX_REVIEW_COMMENT_LENGTH) {
    return `Comment cannot exceed ${MAX_REVIEW_COMMENT_LENGTH} characters.`;
  }

  return "";
}

/**
 * Creates a review for a completed booking via POST /api/v1/reviews.
 */
export async function createReview(
  { bookingId, rating, comment },
  client = apiClient
) {
  const body = {
    bookingId,
    rating: Number(rating),
  };
  const trimmedComment = typeof comment === "string" ? comment.trim() : "";
  if (trimmedComment) {
    body.comment = trimmedComment;
  }

  const response = await client.post("/reviews", body);
  return response?.data?.review || null;
}

/**
 * Updates an owned review via PATCH /api/v1/reviews/:id.
 */
export async function updateReview(
  { reviewId, rating, comment },
  client = apiClient
) {
  const body = {};
  if (rating !== undefined) {
    body.rating = Number(rating);
  }
  if (comment !== undefined) {
    body.comment = String(comment).trim();
  }

  const response = await client.patch(`/reviews/${reviewId}`, body);
  return response?.data?.review || null;
}

/**
 * Deletes a review via DELETE /api/v1/reviews/:id.
 */
export async function deleteReview(reviewId, client = apiClient) {
  await client.delete(`/reviews/${reviewId}`);
  return reviewId;
}

/**
 * Fetches a single review by ID via GET /api/v1/reviews/:id.
 */
export async function fetchReviewById(reviewId, client = apiClient) {
  const response = await client.get(`/reviews/${reviewId}`);
  return response?.data?.review || null;
}

