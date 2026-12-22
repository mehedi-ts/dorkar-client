"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  EmptyState,
  Modal,
  ProviderCard,
  ServiceCard,
  useToast,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import {
  mockCustomerFavourites,
  mockServices,
  mockUsers,
} from "@/mocks";

export default function CustomerFavouritesPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("services");
  const [savedServiceIds, setSavedServiceIds] = useState(
    mockCustomerFavourites.serviceIds
  );
  const [savedProviderIds, setSavedProviderIds] = useState(
    mockCustomerFavourites.providerIds
  );
  const [removeTarget, setRemoveTarget] = useState(null);

  const savedServices = mockServices.filter((s) =>
    savedServiceIds.includes(s._id)
  );
  const savedProviders = mockUsers.filter((u) =>
    savedProviderIds.includes(u._id)
  );

  const handleConfirmRemove = () => {
    if (!removeTarget) return;

    if (removeTarget.type === "service") {
      setSavedServiceIds((prev) => prev.filter((id) => id !== removeTarget.id));
    } else {
      setSavedProviderIds((prev) =>
        prev.filter((id) => id !== removeTarget.id)
      );
    }

    showToast({
      title: "Removed from favourites (Mock)",
      message: `${removeTarget.label} was removed from your saved list.`,
      tone: "info",
    });
    setRemoveTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal">
                Saved Items
              </p>
              <Badge variant="neutral">Frontend Mock (P2 Backend)</Badge>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-navy">
              Favourites
            </h1>
            <p className="mt-1 text-sm text-charcoal">
              Quickly revisit saved services and trusted providers.
            </p>
          </div>

          <Link href={ROUTES.SERVICES}>
            <Button variant="outline" size="sm">
              Explore Services
            </Button>
          </Link>
        </div>

        <div
          role="tablist"
          aria-label="Favourites categories"
          className="mt-5 flex gap-2 border-b border-mist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "services"}
            onClick={() => setActiveTab("services")}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
              activeTab === "services"
                ? "border-navy text-navy"
                : "border-transparent text-charcoal hover:text-navy"
            }`}
          >
            Services ({savedServices.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "providers"}
            onClick={() => setActiveTab("providers")}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
              activeTab === "providers"
                ? "border-navy text-navy"
                : "border-transparent text-charcoal hover:text-navy"
            }`}
          >
            Providers ({savedProviders.length})
          </button>
        </div>
      </div>

      {activeTab === "services" ? (
        savedServices.length === 0 ? (
          <EmptyState
            title="No saved services"
            description="Services you save while browsing will appear here."
            action={
              <Link href={ROUTES.SERVICES}>
                <Button variant="primary" size="sm">
                  Browse Services
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedServices.map((service) => (
              <div key={service._id} className="flex flex-col gap-2">
                <ServiceCard service={service} className="flex-1" />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setRemoveTarget({
                      type: "service",
                      id: service._id,
                      label: service.title,
                    })
                  }
                >
                  Remove from favourites
                </Button>
              </div>
            ))}
          </div>
        )
      ) : savedProviders.length === 0 ? (
        <EmptyState
          title="No saved providers"
          description="Service providers you bookmark will appear here."
          action={
            <Link href={ROUTES.SERVICES}>
              <Button variant="primary" size="sm">
                Discover Providers
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {savedProviders.map((provider) => (
            <div key={provider._id} className="flex flex-col gap-2">
              <ProviderCard provider={provider} className="flex-1" />
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setRemoveTarget({
                    type: "provider",
                    id: provider._id,
                    label:
                      provider.providerProfile?.businessName || provider.name,
                  })
                }
              >
                Remove from favourites
              </Button>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title="Remove from favourites"
        description={
          removeTarget
            ? `Remove "${removeTarget.label}" from your saved list?`
            : ""
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setRemoveTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmRemove}>
              Remove
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal">
          You can add this item back anytime while browsing the marketplace.
        </p>
      </Modal>
    </div>
  );
}

