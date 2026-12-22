import Link from "next/link";
import { ProviderServiceForm } from "@/components/services/ProviderServiceForm";
import { ROUTES } from "@/constants/routes";

export const metadata = {
  title: "Add New Service — Dorkar Provider",
  description: "Create a new home service listing on Dorkar.",
};

export default function ProviderNewServicePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href={ROUTES.PROVIDER.SERVICES}
            className="text-sm font-medium text-teal hover:underline"
          >
            ← Back to My Services
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-navy">
            Add new service
          </h1>
          <p className="mt-1 text-sm text-charcoal">
            Define transparent BDT pricing, duration, and covered areas.
          </p>
        </div>
      </div>

      <ProviderServiceForm mode="create" />
    </div>
  );
}

