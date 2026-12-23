"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
  useToast,
} from "@/components";
import { SERVICE_CATEGORIES } from "@/constants/categories";
import { ROUTES } from "@/constants/routes";
import { SERVICE_STATUS } from "@/constants/statuses";
import {
  useDeactivateProviderServiceMutation,
  useProviderServicesQuery,
  useUpdateProviderServiceMutation,
} from "@/features/services/useServiceQueries";
import { formatCurrency } from "@/utils/formatCurrency";

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: SERVICE_STATUS.ACTIVE, label: "Active" },
  { value: SERVICE_STATUS.INACTIVE, label: "Inactive" },
];

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

export default function ProviderServicesPage() {
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [reactivatingId, setReactivatingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading, isError, error, refetch } = useProviderServicesQuery(
    {
      search: debouncedSearch,
      status: statusFilter,
      category: categoryFilter,
      page: currentPage,
      limit: PAGE_SIZE,
    }
  );

  const deactivateMutation = useDeactivateProviderServiceMutation();
  const updateMutation = useUpdateProviderServiceMutation();

  const services = data?.items ?? [];
  const pagination = data?.pagination ?? {
    currentPage,
    limit: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget || deactivateMutation.isPending) return;
    try {
      await deactivateMutation.mutateAsync(deactivateTarget._id);
      showToast({
        title: "Service deactivated",
        message: `"${deactivateTarget.title}" is now hidden from new bookings while preserving booking history.`,
        tone: "info",
      });
      setDeactivateTarget(null);
    } catch (err) {
      showToast({
        title: "Deactivation failed",
        message: err?.message || "Unable to deactivate this service.",
        tone: "danger",
      });
    }
  };

  const handleReactivate = async (service) => {
    if (updateMutation.isPending) return;
    setReactivatingId(service._id);
    try {
      await updateMutation.mutateAsync({
        serviceId: service._id,
        payload: { status: SERVICE_STATUS.ACTIVE },
      });
      showToast({
        title: "Service activated",
        message: `"${service.title}" is now active in the catalog.`,
        tone: "success",
      });
    } catch (err) {
      showToast({
        title: "Activation failed",
        message: err?.message || "Unable to activate this service.",
        tone: "danger",
      });
    } finally {
      setReactivatingId(null);
    }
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
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Category"
              placeholder="All categories"
              options={CATEGORY_OPTIONS}
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Status"
              placeholder="All statuses"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading services">
          <Skeleton className="h-28 w-full rounded-md" />
          <Skeleton className="h-28 w-full rounded-md" />
          <Skeleton className="h-28 w-full rounded-md" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load your services"
          description={error?.message || "Could not fetch your service catalog."}
          onRetry={refetch}
        />
      ) : services.length === 0 ? (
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
                  setDebouncedSearch("");
                  setStatusFilter("");
                  setCategoryFilter("");
                  setCurrentPage(1);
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
        <>
          <div className="space-y-4">
            {services.map((service) => (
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
                    {service.status === SERVICE_STATUS.ACTIVE ? (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setDeactivateTarget(service)}
                      >
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        isLoading={
                          updateMutation.isPending &&
                          reactivatingId === service._id
                        }
                        disabled={updateMutation.isPending}
                        onClick={() => handleReactivate(service)}
                      >
                        Activate
                      </Button>
                    )}
                  </div>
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
        isOpen={Boolean(deactivateTarget)}
        onClose={() =>
          !deactivateMutation.isPending && setDeactivateTarget(null)
        }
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
              disabled={deactivateMutation.isPending}
              onClick={() => setDeactivateTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deactivateMutation.isPending}
              disabled={deactivateMutation.isPending}
              onClick={handleConfirmDeactivate}
            >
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
