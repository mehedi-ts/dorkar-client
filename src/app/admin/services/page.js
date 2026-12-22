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
import { ROLES } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import { SERVICE_STATUS } from "@/constants/statuses";
import { mockBookings, mockServices, mockUsers } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";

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
  const [services, setServices] = useState(mockServices);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [providerFilter, setProviderFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [detailTarget, setDetailTarget] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);

  const providerOptions = useMemo(
    () =>
      mockUsers
        .filter((u) => u.role === ROLES.PROVIDER)
        .map((p) => ({
          value: p._id,
          label: p.providerProfile?.businessName || p.name,
        })),
    []
  );

  const enrichedServices = useMemo(
    () =>
      services.map((s) => {
        const provider = mockUsers.find((u) => u._id === s.providerId);
        const bookingCount = mockBookings.filter(
          (b) => b.serviceId === s._id
        ).length;
        return {
          ...s,
          providerName:
            provider?.providerProfile?.businessName ||
            provider?.name ||
            "Provider",
          providerEmail: provider?.email || "",
          bookingCount,
        };
      }),
    [services]
  );

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedServices.filter((s) => {
      if (categoryFilter && s.category !== categoryFilter) return false;
      if (providerFilter && s.providerId !== providerFilter) return false;
      if (statusFilter && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.providerName.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [
    enrichedServices,
    searchQuery,
    categoryFilter,
    providerFilter,
    statusFilter,
  ]);

  const handleConfirmToggle = () => {
    if (!toggleTarget) return;
    const nextStatus =
      toggleTarget.status === SERVICE_STATUS.ACTIVE
        ? SERVICE_STATUS.INACTIVE
        : SERVICE_STATUS.ACTIVE;

    setServices((prev) =>
      prev.map((item) =>
        item._id === toggleTarget._id ? { ...item, status: nextStatus } : item
      )
    );

    showToast({
      title: `Service ${nextStatus === SERVICE_STATUS.ACTIVE ? "activated" : "deactivated"} (Mock)`,
      message: `"${toggleTarget.title}" is now ${nextStatus}. Historical bookings remain preserved.`,
      tone: "info",
    });
    setToggleTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          Catalog Moderation
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          Marketplace services
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          Inspect all provider listings. Deactivating a service preserves
          historical booking references.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4">
            <Input
              label="Search services"
              placeholder="Title, category, or provider"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="lg:col-span-3">
            <Select
              label="Category"
              placeholder="All categories"
              options={CATEGORY_OPTIONS}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            />
          </div>
          <div className="lg:col-span-3">
            <Select
              label="Provider"
              placeholder="All providers"
              options={providerOptions}
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
            />
          </div>
          <div className="lg:col-span-2">
            <Select
              label="Status"
              placeholder="All"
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
          description="Try resetting your search or filter selections."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("");
                setProviderFilter("");
                setStatusFilter("");
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="bg-surface border border-mist rounded-md p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-mist text-xs uppercase tracking-wider text-charcoal">
                  <th className="py-2.5 pr-4 font-medium">Service</th>
                  <th className="py-2.5 pr-4 font-medium">Provider</th>
                  <th className="py-2.5 pr-4 font-medium">Price</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {filteredServices.map((s) => (
                  <tr key={s._id} className="hover:bg-warm-white/60">
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-navy">{s.title}</p>
                      <p className="text-xs text-charcoal">
                        {s.category} · {s.duration} min · {s.bookingCount}{" "}
                        bookings
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <Link
                        href={ROUTES.ADMIN.USER_DETAIL(s.providerId)}
                        className="text-teal hover:underline font-medium"
                      >
                        {s.providerName}
                      </Link>
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-navy whitespace-nowrap">
                      {formatCurrency(s.price, s.currency)}
                    </td>
                    <td className="py-3.5 pr-4">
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
                    <td className="py-3.5 text-right">
                      <div className="inline-flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDetailTarget(s)}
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget?.title || "Service details"}
        description={detailTarget ? `Category: ${detailTarget.category}` : ""}
        footer={
          <Button variant="outline" onClick={() => setDetailTarget(null)}>
            Close
          </Button>
        }
      >
        {detailTarget && (
          <div className="space-y-3 text-sm">
            <p className="text-charcoal">{detailTarget.description}</p>
            <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-mist">
              <div>
                <dt className="text-xs text-charcoal">Provider</dt>
                <dd className="font-medium text-navy">
                  {detailTarget.providerName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-charcoal">Price</dt>
                <dd className="font-semibold text-navy">
                  {formatCurrency(detailTarget.price, detailTarget.currency)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-charcoal">Service Areas</dt>
                <dd className="text-navy">
                  {detailTarget.serviceAreas?.join(", ")}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-charcoal">Historical Bookings</dt>
                <dd className="text-navy">{detailTarget.bookingCount}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        title={
          toggleTarget?.status === SERVICE_STATUS.ACTIVE
            ? "Deactivate service"
            : "Activate service"
        }
        description={
          toggleTarget ? `Confirm status update for "${toggleTarget.title}".` : ""
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setToggleTarget(null)}>
              Cancel
            </Button>
            <Button
              variant={
                toggleTarget?.status === SERVICE_STATUS.ACTIVE
                  ? "danger"
                  : "secondary"
              }
              onClick={handleConfirmToggle}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal">
          Deactivating a service prevents new bookings while keeping all
          existing booking records intact.
        </p>
      </Modal>
    </div>
  );
}

