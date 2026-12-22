"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Select,
  useToast,
} from "@/components";
import { SERVICE_CATEGORIES } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { SERVICE_STATUS } from "@/constants/statuses";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { mockServices } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";

const STATUS_OPTIONS = [
  { value: SERVICE_STATUS.ACTIVE, label: "Active" },
  { value: SERVICE_STATUS.INACTIVE, label: "Inactive" },
];

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

export default function ProviderServicesPage() {
  const { user } = useMockAuth();
  const { showToast } = useToast();

  const [services, setServices] = useState(() =>
    mockServices.filter((s) => !user?._id || s.providerId === user._id)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((service) => {
      if (statusFilter && service.status !== statusFilter) return false;
      if (categoryFilter && service.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        service.title.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q)
      );
    });
  }, [services, searchQuery, statusFilter, categoryFilter]);

  const handleConfirmDeactivate = () => {
    if (!deactivateTarget) return;

    setServices((prev) =>
      prev.map((item) =>
        item._id === deactivateTarget._id
          ? { ...item, status: SERVICE_STATUS.INACTIVE }
          : item
      )
    );

    showToast({
      title: "Service deactivated (Mock)",
      message: `"${deactivateTarget.title}" is now hidden from new bookings while preserving booking history.`,
      tone: "info",
    });
    setDeactivateTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              Service Catalog
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-navy">
              My services
            </h1>
            <p className="mt-1 text-xs text-charcoal">
              Deactivating a service hides it from new bookings without removing
              historical booking records.
            </p>
          </div>
          <Link href={ROUTES.PROVIDER.NEW_SERVICE}>
            <Button variant="primary" size="md">
              + Add New Service
            </Button>
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <Input
              label="Search services"
              placeholder="Search by service title"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Category"
              placeholder="All categories"
              options={CATEGORY_OPTIONS}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Status"
              placeholder="All statuses"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
        </div>
      </div>

      {filteredServices.length === 0 ? (
        <EmptyState
          title="No matching services"
          description="No services match your current filters, or you have not created a service yet."
          action={
            searchQuery || statusFilter || categoryFilter ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("");
                  setCategoryFilter("");
                }}
              >
                Reset filters
              </Button>
            ) : (
              <Link href={ROUTES.PROVIDER.NEW_SERVICE}>
                <Button variant="primary" size="sm">
                  Add New Service
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredServices.map((service) => (
            <article
              key={service._id}
              className="bg-surface border border-mist rounded-md p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div className="h-20 w-24 shrink-0 rounded-sm overflow-hidden bg-mist/40 border border-mist">
                  {service.images?.[0]?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.images[0].url}
                      alt={service.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-[11px] text-charcoal">
                      No image
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">{service.category}</Badge>
                    <Badge
                      variant={
                        service.status === SERVICE_STATUS.ACTIVE
                          ? "teal"
                          : "warning"
                      }
                    >
                      {service.status === SERVICE_STATUS.ACTIVE
                        ? "Active"
                        : "Inactive"}
                    </Badge>
                  </div>
                  <h2 className="text-base font-semibold text-navy truncate">
                    {service.title}
                  </h2>
                  <p className="text-xs text-charcoal">
                    {service.duration} min ·{" "}
                    {service.serviceAreas?.join(", ") || "Dhaka"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-mist">
                <span className="text-base font-semibold text-navy">
                  {formatCurrency(service.price, service.currency)}
                </span>

                <div className="flex items-center gap-2">
                  <Link href={ROUTES.PROVIDER.EDIT_SERVICE(service._id)}>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </Link>
                  {service.status === SERVICE_STATUS.ACTIVE && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeactivateTarget(service)}
                    >
                      Deactivate
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        title="Deactivate service"
        description={
          deactivateTarget
            ? `Deactivate "${deactivateTarget.title}"?`
            : ""
        }
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setDeactivateTarget(null)}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDeactivate}>
              Deactivate Service
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal">
          Inactive services cannot receive new customer bookings, but all
          existing and historical bookings remain preserved.
        </p>
      </Modal>
    </div>
  );
}

