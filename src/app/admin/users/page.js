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
import { ROLES, ROLE_LABELS } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import { USER_STATUS } from "@/constants/statuses";
import { useAuth } from "@/providers/AuthProvider";
import {
  useAdminUsersQuery,
  useUpdateAdminUserRoleMutation,
  useUpdateAdminUserStatusMutation,
} from "@/features/admin/useAdminQueries";
import { formatAppointmentDate } from "@/utils/formatDate";

const PAGE_SIZE = 10;

const ROLE_OPTIONS = Object.values(ROLES).map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

const STATUS_OPTIONS = [
  { value: USER_STATUS.ACTIVE, label: "Active" },
  { value: USER_STATUS.BLOCKED, label: "Blocked" },
];

export default function AdminUsersPage() {
  const { user: currentAdmin } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [statusTarget, setStatusTarget] = useState(null);
  const [roleTarget, setRoleTarget] = useState(null);
  const [nextRole, setNextRole] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading, isError, error, refetch } = useAdminUsersQuery({
    search: debouncedSearch,
    role: roleFilter,
    status: statusFilter,
    page: currentPage,
    limit: PAGE_SIZE,
  });

  const updateRoleMutation = useUpdateAdminUserRoleMutation();
  const updateStatusMutation = useUpdateAdminUserStatusMutation();

  const users = data?.items ?? [];
  const pagination = data?.pagination ?? {
    currentPage,
    limit: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  };

  const handleConfirmStatusToggle = async () => {
    if (!statusTarget || updateStatusMutation.isPending) return;
    if (String(statusTarget._id) === String(currentAdmin?._id)) {
      showToast({
        title: "Action blocked",
        message: "Administrators cannot block their own account.",
        tone: "danger",
      });
      setStatusTarget(null);
      return;
    }

    const updatedStatus =
      statusTarget.status === USER_STATUS.ACTIVE
        ? USER_STATUS.BLOCKED
        : USER_STATUS.ACTIVE;

    try {
      await updateStatusMutation.mutateAsync({
        userId: statusTarget._id,
        status: updatedStatus,
      });
      showToast({
        title: `Account ${updatedStatus}`,
        message: `${statusTarget.name} is now ${updatedStatus}.`,
        tone: "info",
      });
      setStatusTarget(null);
    } catch (err) {
      showToast({
        title: "Status update failed",
        message: err?.message || "Unable to update account status.",
        tone: "danger",
      });
    }
  };

  const handleConfirmRoleChange = async () => {
    if (!roleTarget || !nextRole || updateRoleMutation.isPending) return;
    if (String(roleTarget._id) === String(currentAdmin?._id)) {
      showToast({
        title: "Action blocked",
        message: "Administrators cannot change their own role.",
        tone: "danger",
      });
      setRoleTarget(null);
      return;
    }

    try {
      await updateRoleMutation.mutateAsync({
        userId: roleTarget._id,
        role: nextRole,
      });
      showToast({
        title: "Role updated",
        message: `${roleTarget.name} is now assigned the ${ROLE_LABELS[nextRole]} role.`,
        tone: "success",
      });
      setRoleTarget(null);
    } catch (err) {
      showToast({
        title: "Role update failed",
        message: err?.message || "Unable to update user role.",
        tone: "danger",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          Access Governance
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          User management
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          Manage platform accounts, roles, and access status. Administrators
          cannot modify their own role or block themselves.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <Input
              label="Search users"
              placeholder="Search by name or email"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Role"
              placeholder="All roles"
              options={ROLE_OPTIONS}
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Account status"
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
        <div className="space-y-3" aria-busy="true" aria-label="Loading users">
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
          <Skeleton className="h-20 w-full rounded-md" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Unable to load users"
          message={error?.message || "Could not fetch platform users."}
          onRetry={refetch}
        />
      ) : users.length === 0 ? (
        <EmptyState
          title="No matching users"
          description="Try clearing your search or role/status filters."
          action={
            searchQuery || roleFilter || statusFilter ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setDebouncedSearch("");
                  setRoleFilter("");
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
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Registered</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist text-sm">
                  {users.map((u) => {
                    const isSelf = String(u._id) === String(currentAdmin?._id);
                    return (
                      <tr key={u._id} className="hover:bg-warm-white/60">
                        <td className="py-3.5 px-4">
                          <Link
                            href={ROUTES.ADMIN.USER_DETAIL(u._id)}
                            className="font-semibold text-navy hover:text-teal hover:underline"
                          >
                            {u.name}
                          </Link>
                          <p className="text-xs text-charcoal">{u.email}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={u.role === ROLES.ADMIN ? "gold" : "navy"}
                          >
                            {ROLE_LABELS[u.role] || u.role}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={
                              u.status === USER_STATUS.ACTIVE
                                ? "teal"
                                : "danger"
                            }
                          >
                            {u.status === USER_STATUS.ACTIVE
                              ? "Active"
                              : "Blocked"}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-charcoal">
                          {formatAppointmentDate(u.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link href={ROUTES.ADMIN.USER_DETAIL(u._id)}>
                              <Button variant="outline" size="sm">
                                Details
                              </Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isSelf}
                              onClick={() => {
                                setRoleTarget(u);
                                setNextRole(u.role);
                              }}
                            >
                              Role
                            </Button>
                            <Button
                              variant={
                                u.status === USER_STATUS.ACTIVE
                                  ? "danger"
                                  : "secondary"
                              }
                              size="sm"
                              disabled={isSelf}
                              onClick={() => setStatusTarget(u)}
                            >
                              {u.status === USER_STATUS.ACTIVE
                                ? "Block"
                                : "Unblock"}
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
        isOpen={Boolean(statusTarget)}
        onClose={() =>
          !updateStatusMutation.isPending && setStatusTarget(null)
        }
        title={
          statusTarget?.status === USER_STATUS.ACTIVE
            ? "Block user account"
            : "Unblock user account"
        }
        description={
          statusTarget
            ? `Are you sure you want to ${
                statusTarget.status === USER_STATUS.ACTIVE ? "block" : "unblock"
              } ${statusTarget.name} (${statusTarget.email})?`
            : ""
        }
        footer={
          <>
            <Button
              variant="outline"
              disabled={updateStatusMutation.isPending}
              onClick={() => setStatusTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant={
                statusTarget?.status === USER_STATUS.ACTIVE
                  ? "danger"
                  : "secondary"
              }
              isLoading={updateStatusMutation.isPending}
              disabled={updateStatusMutation.isPending}
              onClick={handleConfirmStatusToggle}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal">
          {statusTarget?.status === USER_STATUS.ACTIVE
            ? "Blocked users are immediately prevented from accessing authenticated endpoints."
            : "Unblocking restores the user's access to their account."}
        </p>
      </Modal>

      <Modal
        isOpen={Boolean(roleTarget)}
        onClose={() => !updateRoleMutation.isPending && setRoleTarget(null)}
        title="Change user role"
        description={
          roleTarget ? `Select a new role for ${roleTarget.name}.` : ""
        }
        footer={
          <>
            <Button
              variant="outline"
              disabled={updateRoleMutation.isPending}
              onClick={() => setRoleTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={updateRoleMutation.isPending}
              disabled={updateRoleMutation.isPending}
              onClick={handleConfirmRoleChange}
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
    </div>
  );
}
