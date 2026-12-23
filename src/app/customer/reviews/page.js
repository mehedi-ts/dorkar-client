"use client";

import Link from "next/link";
import {
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components";
import { BookingReviewSection } from "@/components/reviews/BookingReviewSection";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS } from "@/constants/statuses";
import { useCustomerBookingsQuery } from "@/features/bookings/useBookingQueries";

export default function CustomerReviewsPage() {
  const { data, isLoading, isError, error, refetch } = useCustomerBookingsQuery({
    status: BOOKING_STATUS.COMPLETED,
    page: 1,
    limit: 20,
  });

  const completedBookings = data?.items ?? [];

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal">
            Service Feedback
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-navy">
            My reviews
          </h1>
          <p className="mt-1 text-sm text-charcoal">
            Submit, update, or manage reviews for your completed bookings.
          </p>
        </div>
        <Link href={ROUTES.CUSTOMER.BOOKINGS}>
          <Button variant="outline" size="sm">
            View All Bookings
          </Button>
        </Link>
      </section>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading completed bookings">
          <Skeleton className="h-44 w-full rounded-md" />
          <Skeleton className="h-44 w-full rounded-md" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load completed bookings"
          description={
            error?.message || "Could not load your eligible bookings."
          }
          onRetry={refetch}
        />
      ) : completedBookings.length === 0 ? (
        <EmptyState
          title="No completed bookings yet"
          description="Once a service provider marks your booking as completed, you can leave a review here."
          action={
            <Link href={ROUTES.SERVICES}>
              <Button variant="primary" size="sm">
                Browse Services
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {completedBookings.map((booking) => (
            <BookingReviewSection key={booking._id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  );
}

