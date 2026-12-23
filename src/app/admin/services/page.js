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
  useAdminServiceDetailQuery,
  useAdminServicesQuery,
  useUpdateAdminServiceStatusMutation,
} from "@/features/admin/useAdminQueries";
import { formatCurrency } from "@/utils/formatCurrency";

const PAGE_SIZE = 10;

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((c) => ({
  value: c,
  label: c,
}));

const STATUS_OPTIONS = [
  { value: SERVICE_STATUS.ACTIVE, label: "Active" },
  { value: SERVICE_STATUS.INACTIVE, label: "Inactive" },
];

export default function AdminServicesPage() {
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [detailServiceId, setDetailServiceId] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading, isError, error, refetch } = useAdminServicesQuery({
    search: debouncedSearch,
    category: categoryFilter,
    status: statusFilter,
    page: currentPage,
    limit: PAGE_SIZE,
  });

  const { data: detailService, isLoading: isDetailLoading } =
    useAdminServiceDetailQuery(detailServiceId);

  const updateStatusMutation = useUpdateAdminServiceStatusMutation();

  const services = data?.items ?? [];
  const pagination = data?.pagination ?? {
    currentPage,
    limit: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  };

  const handleConfirmToggle = async () => {
    if (!toggleTarget || updateStatusMutation.isPending) return;
    const nextStatus =
      toggleTarget.status === SERVICE_STATUS.ACTIVE
        ? SERVICE_STATUS.INACTIVE
        : SERVICE_STATUS.ACTIVE;

    try {
      await updateStatusMutation.mutateAsync({
        serviceId: toggleTarget._id,
        status: nextStatus,
      });
      showToast({
        title:
          nextStatus === SERVICE_STATUS.ACTIVE
            ? "Service activated"
            : "Service deactivated",
        message: `"${toggleTarget.title}" is now ${nextStatus}.`,
        tone: "info",
      });
      setToggleTarget(null);
    } catch (err) {
      showToast({
        title: "Status update failed",
        message: err?.message || "Unable to update service status.",
        tone: "danger",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          Catalog Moderation
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          Service management
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          Review platform listings and activate or deactivate services while
          preserving historical bookings.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <Input
              label="Search services"
              placeholder="Search by service title or description"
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
        <div
          className="space-y-3"
          aria-busy="true"
          aria-label="Loading services"
        >
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load services"
          message={error?.message || "Could not fetch platform services."}
          onRetry={refetch}
        />
      ) : services.length === 0 ? (
        <EmptyState
          title="No matching services"
          description="Try clearing one or more catalog filters."
          action={
            searchQuery || categoryFilter || statusFilter ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setDebouncedSearch("");
                  setCategoryFilter("");
                  setStatusFilter("");
                  setCurrentPage(1);
                }}
              >
                Reset filters
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="bg-surface border border-mist rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-warm-white border-b border-mist text-xs font-semibold uppercase tracking-wider text-charcoal">
                    <th className="py-3 px-4">Service</th>
                    <th className="py-3 px-4">Provider</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist text-sm">
                  {services.map((s) => {
                    const providerName =
                      s.provider?.providerProfile?.businessName ||
                      s.provider?.name ||
                      "Provider";
                    return (
                      <tr key={s._id} className="hover:bg-warm-white/60">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-navy">{s.title}</p>
                          <p className="text-xs text-charcoal">
                            {s.category} · {s.duration} min
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <Link
                            href={ROUTES.ADMIN.USER_DETAIL(s.providerId)}
                            className="text-sm font-medium text-teal hover:underline"
                          >
                            {providerName}
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-navy">
                          {formatCurrency(s.price, s.currency)}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={
                              s.status === SERVICE_STATUS.ACTIVE
                                ? "teal"
                                : "warning"
                            }
                          >
                            {s.status === SERVICE_STATUS.ACTIVE
                              ? "Active"
                              : "Inactive"}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDetailServiceId(s._id)}
                            >
                              Details
                            </Button>
                            <Button
                              variant={
                                s.status === SERVICE_STATUS.ACTIVE
                                  ? "danger"
                                  : "secondary"
                              }
                              size="sm"
                              onClick={() => setToggleTarget(s)}
                            >
                              {s.status === SERVICE_STATUS.ACTIVE
                                ? "Deactivate"
                                : "Activate"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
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
        isOpen={Boolean(detailServiceId)}
        onClose={() => setDetailServiceId(null)}
        title={detailService?.title || "Service details"}
        description={
          detailService
            ? `${detailService.category} · ${
                detailService.provider?.providerProfile?.businessName ||
                detailService.provider?.name ||
                "Provider"
              }`
            : ""
        }
        footer={
          <Button variant="primary" onClick={() => setDetailServiceId(null)}>
            Close
          </Button>
        }
      >
        {isDetailLoading ? (
          <Skeleton className="h-28 w-full rounded-md" />
        ) : detailService ? (
          <div className="space-y-3 text-sm text-charcoal">
            <p>{detailService.description}</p>
            <p>
              <strong className="text-navy">Price:</strong>{" "}
              {formatCurrency(detailService.price, detailService.currency)}
            </p>
            <p>
              <strong className="text-navy">Duration:</strong>{" "}
              {detailService.duration} min
            </p>
            <p>
              <strong className="text-navy">Service areas:</strong>{" "}
              {detailService.serviceAreas?.join(", ") || "—"}
            </p>
          </div>
        ) : (
          <p className="text-sm text-charcoal">Service details unavailable.</p>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(toggleTarget)}
        onClose={() => !updateStatusMutation.isPending && setToggleTarget(null)}
        title={
          toggleTarget?.status === SERVICE_STATUS.ACTIVE
            ? "Deactivate service"
            : "Activate service"
        }
        description={
          toggleTarget
            ? `Change status for "${toggleTarget.title}"?`
            : ""
        }
        footer={
          <>
            <Button
              variant="outline"
              disabled={updateStatusMutation.isPending}
              onClick={() => setToggleTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant={
                toggleTarget?.status === SERVICE_STATUS.ACTIVE
                  ? "danger"
                  : "secondary"
              }
              isLoading={updateStatusMutation.isPending}
              disabled={updateStatusMutation.isPending}
              onClick={handleConfirmToggle}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal">
          {toggleTarget?.status === SERVICE_STATUS.ACTIVE
            ? "Deactivating hides this service from public discovery and new bookings while preserving past bookings."
            : "Activating makes this service visible in the public catalog again."}
        </p>
      </Modal>
    </div>
  );
}
