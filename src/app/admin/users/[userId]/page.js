"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Modal,
  Select,
  Skeleton,
  useToast,
} from "@/components";
import { ROLES, ROLE_LABELS } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import { SERVICE_STATUS, USER_STATUS } from "@/constants/statuses";
import {
  useAdminServicesQuery,
  useAdminUserDetailQuery,
  useUpdateAdminUserRoleMutation,
  useUpdateAdminUserStatusMutation,
} from "@/features/admin/useAdminQueries";
import { useAuth } from "@/providers/AuthProvider";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatAppointmentDate } from "@/utils/formatDate";

const ROLE_OPTIONS = Object.values(ROLES).map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

export default function AdminUserDetailPage({ params }) {
  const { userId } = use(params);
  const { user: currentAdmin } = useAuth();
  const { showToast } = useToast();

  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [nextRole, setNextRole] = useState("");
  const [isStatusOpen, setIsStatusOpen] = useState(false);

  const {
    data: targetUser,
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminUserDetailQuery(userId);

  const { data: providerServicesData, isLoading: isServicesLoading } =
    useAdminServicesQuery(
      { providerId: userId, limit: 12 },
      { enabled: Boolean(targetUser && targetUser.role === ROLES.PROVIDER) }
    );

  const updateRoleMutation = useUpdateAdminUserRoleMutation();
  const updateStatusMutation = useUpdateAdminUserStatusMutation();

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading user">
        <Skeleton className="h-12 w-48 rounded-md" />
        <Skeleton className="h-64 w-full rounded-md" />
      </div>
    );
  }

  if (isError && error?.status !== 404 && error?.status !== 400) {
    return (
      <ErrorState
        title="Unable to load user"
        message={error?.message || "Could not fetch this user record."}
        onRetry={refetch}
      />
    );
  }

  if (!targetUser) {
    return (
      <EmptyState
        title="User not found"
        description="The requested user record does not exist."
        action={
          <Link href={ROUTES.ADMIN.USERS}>
            <Button variant="primary" size="sm">
              Back to Users
            </Button>
          </Link>
        }
      />
    );
  }

  const isSelf = String(targetUser._id) === String(currentAdmin?._id);
  const relatedServices = providerServicesData?.items ?? [];

  const handleConfirmRole = async () => {
    if (!nextRole || updateRoleMutation.isPending) return;
    try {
      await updateRoleMutation.mutateAsync({
        userId: targetUser._id,
        role: nextRole,
      });
      setIsRoleOpen(false);
      showToast({
        title: "Role updated",
        message: `${targetUser.name} is now ${ROLE_LABELS[nextRole]}.`,
        tone: "success",
      });
    } catch (err) {
      showToast({
        title: "Role update failed",
        message: err?.message || "Unable to update user role.",
        tone: "danger",
      });
    }
  };

  const handleConfirmStatus = async () => {
    if (updateStatusMutation.isPending) return;
    const nextStatus =
      targetUser.status === USER_STATUS.ACTIVE
        ? USER_STATUS.BLOCKED
        : USER_STATUS.ACTIVE;
    try {
      await updateStatusMutation.mutateAsync({
        userId: targetUser._id,
        status: nextStatus,
      });
      setIsStatusOpen(false);
      showToast({
        title: `Account ${nextStatus}`,
        message: `${targetUser.name} is now ${nextStatus}.`,
        tone: "info",
      });
    } catch (err) {
      showToast({
        title: "Status update failed",
        message: err?.message || "Unable to update user status.",
        tone: "danger",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={ROUTES.ADMIN.USERS}
          className="text-sm font-medium text-teal hover:underline"
        >
          ← Back to Users
        </Link>
        <span className="font-mono text-xs text-charcoal">
          User ID: {targetUser._id}
        </span>
      </div>

      <section className="bg-surface border border-mist rounded-md p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={targetUser.role === ROLES.ADMIN ? "gold" : "navy"}
              >
                {ROLE_LABELS[targetUser.role] || targetUser.role}
              </Badge>
              <Badge
                variant={
                  targetUser.status === USER_STATUS.ACTIVE ? "teal" : "danger"
                }
              >
                {targetUser.status === USER_STATUS.ACTIVE ? "Active" : "Blocked"}
              </Badge>
            </div>

            <h1 className="mt-2.5 font-display text-2xl font-bold text-navy">
              {targetUser.name}
            </h1>
            <p className="text-sm text-charcoal">{targetUser.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isSelf}
              onClick={() => {
                setNextRole(targetUser.role);
                setIsRoleOpen(true);
              }}
            >
              Change Role
            </Button>
            <Button
              variant={
                targetUser.status === USER_STATUS.ACTIVE
                  ? "danger"
                  : "secondary"
              }
              size="sm"
              disabled={isSelf}
              onClick={() => setIsStatusOpen(true)}
            >
              {targetUser.status === USER_STATUS.ACTIVE ? "Block" : "Unblock"}
            </Button>
          </div>
        </div>

        <dl className="mt-5 pt-5 border-t border-mist grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <dt className="text-xs uppercase tracking-wider text-charcoal">
              Phone
            </dt>
            <dd className="mt-1 font-medium text-navy">
              {targetUser.phone || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-charcoal">
              Registration Date
            </dt>
            <dd className="mt-1 font-medium text-navy">
              {formatAppointmentDate(targetUser.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-charcoal">
              Address
            </dt>
            <dd className="mt-1 font-medium text-navy">
              {targetUser.address
                ? [
                    targetUser.address.street,
                    targetUser.address.area,
                    targetUser.address.city,
                  ]
                    .filter(Boolean)
                    .join(", ") || "—"
                : "—"}
            </dd>
          </div>
        </dl>

        {targetUser.role === ROLES.PROVIDER && targetUser.providerProfile && (
          <div className="mt-5 pt-5 border-t border-mist space-y-2 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal">
              Provider Profile
            </p>
            <p className="font-semibold text-navy">
              {targetUser.providerProfile.businessName || targetUser.name}
            </p>
            {targetUser.providerProfile.bio && (
              <p className="text-charcoal">{targetUser.providerProfile.bio}</p>
            )}
            <p className="text-xs text-charcoal">
              Areas:{" "}
              {targetUser.providerProfile.serviceAreas?.join(", ") || "—"} ·{" "}
              Experience: {targetUser.providerProfile.experienceYears ?? 0} yrs
            </p>
          </div>
        )}
      </section>

      {targetUser.role === ROLES.PROVIDER && (
        <section className="bg-surface border border-mist rounded-md p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-navy">
            Listed Services ({relatedServices.length})
          </h2>
          {isServicesLoading ? (
            <Skeleton className="h-24 w-full rounded-md" />
          ) : relatedServices.length === 0 ? (
            <p className="text-sm text-charcoal">No services listed.</p>
          ) : (
            <div className="divide-y divide-mist">
              {relatedServices.map((s) => (
                <div
                  key={s._id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-navy">{s.title}</p>
                    <p className="text-xs text-charcoal">
                      {s.category} · {s.duration} min
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        s.status === SERVICE_STATUS.ACTIVE ? "teal" : "warning"
                      }
                    >
                      {s.status}
                    </Badge>
                    <span className="text-sm font-semibold text-navy">
                      {formatCurrency(s.price, s.currency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <Modal
        isOpen={isRoleOpen}
        onClose={() => !updateRoleMutation.isPending && setIsRoleOpen(false)}
        title="Change user role"
        description={`Select a new role for ${targetUser.name}.`}
        footer={
          <>
            <Button
              variant="outline"
              disabled={updateRoleMutation.isPending}
              onClick={() => setIsRoleOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={updateRoleMutation.isPending}
              disabled={updateRoleMutation.isPending}
              onClick={handleConfirmRole}
            >
              Update Role
            </Button>
          </>
        }
      >
        <Select
          label="Role"
          placeholder=""
          options={ROLE_OPTIONS}
          value={nextRole}
          onChange={(e) => setNextRole(e.target.value)}
        />
      </Modal>

      <Modal
        isOpen={isStatusOpen}
        onClose={() => !updateStatusMutation.isPending && setIsStatusOpen(false)}
        title={
          targetUser.status === USER_STATUS.ACTIVE
            ? "Block user account"
            : "Unblock user account"
        }
        description={`Confirm status change for ${targetUser.name}?`}
        footer={
          <>
            <Button
              variant="outline"
              disabled={updateStatusMutation.isPending}
              onClick={() => setIsStatusOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant={
                targetUser.status === USER_STATUS.ACTIVE ? "danger" : "secondary"
              }
              isLoading={updateStatusMutation.isPending}
              disabled={updateStatusMutation.isPending}
              onClick={handleConfirmStatus}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal">
          {targetUser.status === USER_STATUS.ACTIVE
            ? "Blocking prevents this user from authenticating."
            : "Unblocking restores authentication access."}
        </p>
      </Modal>
    </div>
  );
}
