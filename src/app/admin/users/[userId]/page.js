"use client";

import { use } from "react";
import Link from "next/link";
import {
  Badge,
  BookingStatusBadge,
  Button,
  EmptyState,
} from "@/components";
import { ROLES, ROLE_LABELS } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import { USER_STATUS } from "@/constants/statuses";
import { mockBookings, mockServices, mockUsers } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatAppointmentDate } from "@/utils/formatDate";

export default function AdminUserDetailPage({ params }) {
  const { userId } = use(params);
  const targetUser = mockUsers.find((u) => u._id === userId);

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

  const relatedServices = mockServices.filter(
    (s) => s.providerId === targetUser._id
  );
  const relatedBookings = mockBookings.filter(
    (b) => b.customerId === targetUser._id || b.providerId === targetUser._id
  );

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
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={targetUser.role === ROLES.ADMIN ? "gold" : "navy"}>
            {ROLE_LABELS[targetUser.role]}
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
                    targetUser.address.area,
                    targetUser.address.city,
                    targetUser.address.postalCode,
                  ]
                    .filter(Boolean)
                    .join(", ")
                : "—"}
            </dd>
          </div>
        </dl>

        {targetUser.role === ROLES.PROVIDER && targetUser.providerProfile && (
          <div className="mt-5 pt-5 border-t border-mist space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-teal">
              Provider Profile
            </h2>
            <p className="text-sm font-semibold text-navy">
              {targetUser.providerProfile.businessName} (
              {targetUser.providerProfile.experienceYears} yrs experience)
            </p>
            <p className="text-sm text-charcoal">
              {targetUser.providerProfile.bio}
            </p>
            <p className="text-xs text-charcoal">
              Service Areas:{" "}
              {targetUser.providerProfile.serviceAreas?.join(", ")}
            </p>
          </div>
        )}
      </section>

      {targetUser.role === ROLES.PROVIDER && (
        <section className="bg-surface border border-mist rounded-md p-6">
          <h2 className="font-display text-lg font-semibold text-navy">
            Related services ({relatedServices.length})
          </h2>
          {relatedServices.length === 0 ? (
            <p className="mt-2 text-sm text-charcoal">
              No services listed by this provider.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-mist text-sm">
              {relatedServices.map((s) => (
                <li
                  key={s._id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-medium text-navy">{s.title}</p>
                    <p className="text-xs text-charcoal">{s.category}</p>
                  </div>
                  <span className="font-semibold text-navy">
                    {formatCurrency(s.price, s.currency)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="bg-surface border border-mist rounded-md p-6">
        <h2 className="font-display text-lg font-semibold text-navy">
          Related bookings ({relatedBookings.length})
        </h2>
        {relatedBookings.length === 0 ? (
          <p className="mt-2 text-sm text-charcoal">
            No bookings associated with this user.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-mist text-sm">
            {relatedBookings.map((b) => (
              <li
                key={b._id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <Link
                    href={ROUTES.ADMIN.BOOKING_DETAIL(b._id)}
                    className="font-medium text-navy hover:text-teal hover:underline"
                  >
                    {b.priceSnapshot?.serviceTitle}
                  </Link>
                  <p className="text-xs text-charcoal">
                    {formatAppointmentDate(b.appointmentStart)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <BookingStatusBadge status={b.bookingStatus} />
                  <BookingStatusBadge status={b.paymentStatus} type="payment" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

