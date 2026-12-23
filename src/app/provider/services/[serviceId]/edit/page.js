"use client";

import { use } from "react";
import Link from "next/link";
import { Button, EmptyState, ErrorState, Skeleton } from "@/components";
import { ProviderServiceForm } from "@/components/services/ProviderServiceForm";
import { ROUTES } from "@/constants/routes";
import { useProviderServiceDetailQuery } from "@/features/services/useServiceQueries";

export default function ProviderEditServicePage({ params }) {
  const { serviceId } = use(params);
  const {
    data: service,
    isLoading,
    isError,
    error,
    refetch,
  } = useProviderServiceDetailQuery(serviceId);

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading service">
        <Skeleton className="h-16 w-64 rounded-md" />
        <Skeleton className="h-96 w-full rounded-md" />
      </div>
    );
  }

  if (isError && error?.status !== 404 && error?.status !== 400) {
    return (
      <ErrorState
        title="Unable to load service"
        description={
          error?.message || "Could not load this service for editing."
        }
        onRetry={error?.status === 403 ? undefined : refetch}
      />
    );
  }

  if (!service) {
    return (
      <EmptyState
        title="Service not found"
        description="The requested service could not be found or does not belong to your provider account."
        action={
          <Link href={ROUTES.PROVIDER.SERVICES}>
            <Button variant="primary" size="sm">
              Back to My Services
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={ROUTES.PROVIDER.SERVICES}
          className="text-sm font-medium text-teal hover:underline"
        >
          ← Back to My Services
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-navy">
          Edit service
        </h1>
        <p className="mt-1 text-sm text-charcoal">
          Price updates apply only to future bookings; existing bookings keep
          their original price snapshot.
        </p>
      </div>

      <ProviderServiceForm initialService={service} mode="edit" />
    </div>
  );
}
