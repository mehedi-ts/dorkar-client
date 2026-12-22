"use client";

import { use } from "react";
import Link from "next/link";
import { Button, EmptyState } from "@/components";
import { ProviderServiceForm } from "@/components/services/ProviderServiceForm";
import { ROUTES } from "@/constants/routes";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { mockServices } from "@/mocks";

export default function ProviderEditServicePage({ params }) {
  const { serviceId } = use(params);
  const { user } = useMockAuth();

  const service = mockServices.find(
    (s) => s._id === serviceId && (!user?._id || s.providerId === user._id)
  );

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

