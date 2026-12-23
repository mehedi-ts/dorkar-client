"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button, Input, Skeleton, Textarea, useToast } from "@/components";
import { ROLES } from "@/constants/roles";
import { ROUTES } from "@/constants/routes";
import { useCreateBookingMutation } from "@/features/bookings/useBookingQueries";
import { useCreateCheckoutSessionMutation } from "@/features/payments/usePaymentQueries";
import { usePublicProviderAvailabilityQuery } from "@/features/services/useServiceQueries";
import { getFieldErrors } from "@/lib/errors";
import { useAuth } from "@/providers/AuthProvider";
import { formatCurrency } from "@/utils/formatCurrency";
import { matchesArea, normalizeAreaText } from "@/utils/normalizeText";

function generateTimeSlots(availability, dateStr, durationMinutes) {
  if (!availability || !dateStr) return [];
  if (availability.unavailableDates?.includes(dateStr)) return [];

  const parsedDate = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return [];

  const dayOfWeek = parsedDate.getDay();
  const schedule = availability.weeklySchedule?.find(
    (d) => d.dayOfWeek === dayOfWeek
  );
  if (!schedule || !schedule.isAvailable) return [];

  const [startH, startM] = schedule.startTime.split(":").map(Number);
  const [endH, endM] = schedule.endTime.split(":").map(Number);
  const startTotal = startH * 60 + startM;
  const endTotal = endH * 60 + endM;
  const step = Math.max(30, durationMinutes || 60);

  const slots = [];
  for (let mins = startTotal; mins + (durationMinutes || 60) <= endTotal; mins += step) {
    const hh = String(Math.floor(mins / 60)).padStart(2, "0");
    const mm = String(mins % 60).padStart(2, "0");
    slots.push(`${hh}:${mm}`);
  }
  return slots;
}

export function BookingPanel({ service }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, role, isAuthenticated } = useAuth();
  const createBookingMutation = useCreateBookingMutation();
  const createCheckoutMutation = useCreateCheckoutSessionMutation();

  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [selectedSlot, setSelectedSlot] = useState("");
  const [slotError, setSlotError] = useState("");
  const [formError, setFormError] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);

  const {
    data: availability,
    isLoading: isAvailabilityLoading,
    isError: isAvailabilityError,
  } = usePublicProviderAvailabilityQuery(service.providerId, selectedDate);

  const availableSlots = useMemo(
    () => generateTimeSlots(availability, selectedDate, service.duration),
    [availability, selectedDate, service.duration]
  );

  const isBusy =
    createBookingMutation.isPending ||
    createCheckoutMutation.isPending ||
    isRedirecting;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      street: user?.address?.street || "",
      area: user?.address?.area || service.serviceAreas?.[0] || "",
      city: user?.address?.city || "Dhaka",
      postalCode: user?.address?.postalCode || "",
      customerNote: "",
    },
  });

  const onSubmit = async (values) => {
    if (isBusy) return;
    setFormError("");
    setSlotError("");

    if (!isAuthenticated) {
      const target = `${ROUTES.LOGIN}?redirect=${encodeURIComponent(
        ROUTES.SERVICE_DETAIL(service._id)
      )}`;
      router.push(target);
      return;
    }

    if (role !== ROLES.CUSTOMER) {
      setFormError("Only customer accounts can book services.");
      return;
    }

    if (!selectedSlot) {
      setSlotError("Please select an available time slot.");
      return;
    }

    const normalizedArea = normalizeAreaText(values.area);
    const areaCovered = service.serviceAreas?.some((a) =>
      matchesArea(a, normalizedArea)
    );
    if (!areaCovered) {
      setSlotError(
        `Provider covers: ${service.serviceAreas?.join(", ")}. Please enter a covered area.`
      );
      return;
    }

    const appointmentStart = new Date(
      `${selectedDate}T${selectedSlot}:00+06:00`
    ).toISOString();

    const payload = {
      serviceId: service._id,
      appointmentStart,
      address: {
        street: values.street.trim(),
        area: normalizedArea,
        city: values.city.trim(),
        ...(values.postalCode?.trim()
          ? { postalCode: values.postalCode.trim() }
          : {}),
      },
      ...(values.customerNote?.trim()
        ? { customerNote: values.customerNote.trim() }
        : {}),
    };

    let createdBooking = null;
    try {
      createdBooking = await createBookingMutation.mutateAsync(payload);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        const mappedField = field.startsWith("address.")
          ? field.replace("address.", "")
          : field;
        setError(mappedField, { message });
      });
      setFormError(
        err?.message || "Unable to create booking. Please check your details."
      );
      return;
    }

    try {
      const { checkoutUrl } = await createCheckoutMutation.mutateAsync(
        createdBooking._id
      );
      if (!checkoutUrl) {
        throw new Error("Stripe Checkout URL was not returned.");
      }
      setIsRedirecting(true);
      window.location.assign(checkoutUrl);
    } catch (err) {
      showToast({
        title: "Booking created — payment pending",
        message:
          err?.message ||
          "Your booking is reserved for 15 minutes. Complete payment from your booking page.",
        tone: "info",
      });
      router.push(ROUTES.CUSTOMER.BOOKING_DETAIL(createdBooking._id));
    }
  };

  return (
    <aside className="bg-surface border border-mist rounded-md p-6 space-y-5 lg:sticky lg:top-24">
      <div className="pb-4 border-b border-mist flex items-baseline justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-charcoal">
            Service Rate
          </p>
          <p className="mt-0.5 font-display text-2xl font-bold text-navy">
            {formatCurrency(service.price, service.currency)}
          </p>
        </div>
        <span className="text-xs font-medium text-teal">
          {service.duration} min
        </span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          label="Appointment date"
          type="date"
          required
          value={selectedDate}
          onChange={(e) => {
            setSelectedDate(e.target.value);
            setSelectedSlot("");
            setSlotError("");
          }}
        />

        <div className="space-y-1.5">
          <p className="text-sm font-medium text-navy">
            Available time slots ({availability?.timezone || "Asia/Dhaka"})
          </p>
          {isAvailabilityLoading ? (
            <Skeleton className="h-14 w-full rounded-sm" />
          ) : isAvailabilityError ? (
            <p className="text-xs text-danger bg-danger-bg border border-danger/25 rounded-sm p-3">
              Unable to load provider availability right now.
            </p>
          ) : !availability ? (
            <p className="text-xs text-charcoal bg-warm-white border border-mist rounded-sm p-3">
              Provider has not published availability yet.
            </p>
          ) : availableSlots.length === 0 ? (
            <p className="text-xs text-charcoal bg-warm-white border border-mist rounded-sm p-3">
              No slots available on this date. Please select another day.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {availableSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  aria-pressed={selectedSlot === slot}
                  onClick={() => {
                    setSelectedSlot(slot);
                    setSlotError("");
                  }}
                  className={`py-2 px-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                    selectedSlot === slot
                      ? "bg-navy text-white border-navy"
                      : "bg-warm-white text-navy border-mist hover:border-charcoal/40"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          )}
          {slotError && <p className="text-xs text-danger">{slotError}</p>}
        </div>

        <Input
          label="Street address"
          placeholder="e.g. House 14, Road 6"
          required
          error={errors.street?.message}
          {...register("street", { required: "Street address is required." })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Area"
            placeholder="e.g. Dhanmondi"
            required
            error={errors.area?.message}
            {...register("area", { required: "Area is required." })}
          />
          <Input
            label="City"
            placeholder="Dhaka"
            required
            error={errors.city?.message}
            {...register("city", { required: "City is required." })}
          />
        </div>

        <Textarea
          label="Notes for provider (optional)"
          placeholder="Gate instructions or equipment details"
          rows={2}
          {...register("customerNote")}
        />

        {formError && (
          <div
            role="alert"
            className="bg-danger-bg border border-danger/25 text-danger text-xs rounded-sm px-3 py-2.5"
          >
            {formError}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isBusy}
          disabled={isBusy}
          className="w-full"
        >
          {isAuthenticated ? "Proceed to Checkout" : "Log in to Book"}
        </Button>

        <p className="text-[11px] text-charcoal/80 text-center">
          Unpaid reservations expire after 15 minutes (PD-01).
        </p>
      </form>
    </aside>
  );
}

