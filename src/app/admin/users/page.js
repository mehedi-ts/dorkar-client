"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Pagination,
  Select,
  useToast,
} from "@/components";
import { ROLES, ROLE_LABELS } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import { USER_STATUS } from "@/constants/statuses";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { mockUsers } from "@/mocks";
import { formatAppointmentDate } from "@/utils/formatDate";

const PAGE_SIZE = 4;

const ROLE_OPTIONS = Object.values(ROLES).map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

const STATUS_OPTIONS = [
  { value: USER_STATUS.ACTIVE, label: "Active" },
  { value: USER_STATUS.BLOCKED, label: "Blocked" },
];

export default function AdminUsersPage() {
  const { user: currentAdmin } = useMockAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState(mockUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [statusTarget, setStatusTarget] = useState(null);
  const [roleTarget, setRoleTarget] = useState(null);
  const [nextRole, setNextRole] = useState("");

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (statusFilter && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = filteredUsers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleConfirmStatusToggle = () => {
    if (!statusTarget) return;
    if (statusTarget._id === currentAdmin?._id) {
      showToast({
        title: "Action blocked",
        message: "Administrators cannot block their own account.",
        tone: "error",
      });
      setStatusTarget(null);
      return;
    }

    const updatedStatus =
      statusTarget.status === USER_STATUS.ACTIVE
        ? USER_STATUS.BLOCKED
        : USER_STATUS.ACTIVE;

    setUsers((prev) =>
      prev.map((u) =>
        u._id === statusTarget._id ? { ...u, status: updatedStatus } : u
      )
    );

    showToast({
      title: `Account ${updatedStatus} (Mock)`,
      message: `${statusTarget.name} is now ${updatedStatus}.`,
      tone: "info",
    });
    setStatusTarget(null);
  };

  const handleConfirmRoleChange = () => {
    if (!roleTarget || !nextRole) return;
    if (roleTarget._id === currentAdmin?._id) {
      showToast({
        title: "Action blocked",
        message: "Administrators cannot change their own role.",
        tone: "error",
      });
      setRoleTarget(null);
      return;
    }

    setUsers((prev) =>
      prev.map((u) =>
        u._id === roleTarget._id ? { ...u, role: nextRole } : u
      )
    );

    showToast({
      title: "Role updated (Mock)",
      message: `${roleTarget.name} is now assigned the ${ROLE_LABELS[nextRole]} role.`,
      tone: "success",
    });
    setRoleTarget(null);
    setNextRole("");
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-mist rounded-md p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal">
          User Management
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy">
          Registered users
        </h1>
        <p className="mt-1 text-xs text-charcoal">
          Manage user roles and account access. Passwords and authentication
          tokens are never exposed.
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

      {filteredUsers.length === 0 ? (
        <EmptyState
          title="No matching users"
          description="Try clearing your search or role/status filters."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setRoleFilter("");
                setStatusFilter("");
                setCurrentPage(1);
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
                  <th className="py-2.5 pr-4 font-medium">User</th>
                  <th className="py-2.5 pr-4 font-medium">Role</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 pr-4 font-medium">Registered</th>
                  <th className="py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {paginatedUsers.map((u) => {
                  const isSelf = u._id === currentAdmin?._id;
                  return (
                    <tr key={u._id} className="hover:bg-warm-white/60">
                      <td className="py-3.5 pr-4">
                        <Link
                          href={ROUTES.ADMIN.USER_DETAIL(u._id)}
                          className="font-medium text-navy hover:text-teal hover:underline"
                        >
                          {u.name}
                        </Link>
                        <p className="text-xs text-charcoal">{u.email}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge
                          variant={u.role === ROLES.ADMIN ? "gold" : "navy"}
                        >
                          {ROLE_LABELS[u.role] || u.role}
                        </Badge>
                      </td>
                      <td className="py-3.5 pr-4">
                        <Badge
                          variant={
                            u.status === USER_STATUS.ACTIVE ? "teal" : "danger"
                          }
                        >
                          {u.status === USER_STATUS.ACTIVE
                            ? "Active"
                            : "Blocked"}
                        </Badge>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-charcoal whitespace-nowrap">
                        {formatAppointmentDate(u.createdAt)}
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          <Link href={ROUTES.ADMIN.USER_DETAIL(u._id)}>
                            <Button variant="outline" size="sm">
                              Details
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            title={
                              isSelf
                                ? "Cannot change your own role"
                                : "Change role"
                            }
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
                            title={
                              isSelf
                                ? "Cannot block your own account"
                                : undefined
                            }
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

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredUsers.length}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <Modal
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        title={
          statusTarget?.status === USER_STATUS.ACTIVE
            ? "Block user account"
            : "Unblock user account"
        }
        description={
          statusTarget
            ? `${
                statusTarget.status === USER_STATUS.ACTIVE ? "Block" : "Unblock"
              } ${statusTarget.name} (${statusTarget.email})?`
            : ""
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setStatusTarget(null)}>
              Cancel
            </Button>
            <Button
              variant={
                statusTarget?.status === USER_STATUS.ACTIVE
                  ? "danger"
                  : "secondary"
              }
              onClick={handleConfirmStatusToggle}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-charcoal">
          Blocked users are rejected by authentication middleware and cannot
          perform protected operations.
        </p>
      </Modal>

      <Modal
        isOpen={Boolean(roleTarget)}
        onClose={() => setRoleTarget(null)}
        title="Change user role"
        description={
          roleTarget ? `Update role for ${roleTarget.name}.` : ""
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setRoleTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmRoleChange}>
              Save Role
            </Button>
          </>
        }
      >
        <Select
          label="Assigned role"
          placeholder=""
          options={ROLE_OPTIONS}
          value={nextRole}
          onChange={(e) => setNextRole(e.target.value)}
        />
      </Modal>
    </div>
  );
}

