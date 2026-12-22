"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Checkbox,
  Input,
  useToast,
} from "@/components";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { mockProviderAvailability } from "@/mocks";

// Saturday (6) through Friday (5) display order matching Bangladesh workweek
const DISPLAY_DAYS = [
  { dayOfWeek: 6, label: "Saturday" },
  { dayOfWeek: 0, label: "Sunday" },
  { dayOfWeek: 1, label: "Monday" },
  { dayOfWeek: 2, label: "Tuesday" },
  { dayOfWeek: 3, label: "Wednesday" },
  { dayOfWeek: 4, label: "Thursday" },
  { dayOfWeek: 5, label: "Friday" },
];

export default function ProviderAvailabilityPage() {
  const { user } = useMockAuth();
  const { showToast } = useToast();

  const existing = mockProviderAvailability.find(
    (a) => !user?._id || a.providerId === user._id
  );

  const [timezone] = useState(existing?.timezone || "Asia/Dhaka");
  const [weeklySchedule, setWeeklySchedule] = useState(() =>
    DISPLAY_DAYS.map((day) => {
      const found = existing?.weeklySchedule?.find(
        (item) => item.dayOfWeek === day.dayOfWeek
      );
      return (
        found || {
          dayOfWeek: day.dayOfWeek,
          isAvailable: day.dayOfWeek !== 5,
          startTime: "09:00",
          endTime: "18:00",
        }
      );
    })
  );
  const [unavailableDates, setUnavailableDates] = useState(
    existing?.unavailableDates || []
  );
  const [newUnavailableDate, setNewUnavailableDate] = useState("");
  const [dateError, setDateError] = useState("");
  const [scheduleError, setScheduleError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const updateDay = (dayOfWeek, patch) => {
    setScheduleError("");
    setWeeklySchedule((prev) =>
      prev.map((item) =>
        item.dayOfWeek === dayOfWeek ? { ...item, ...patch } : item
      )
    );
  };

  const handleAddUnavailableDate = () => {
    if (!newUnavailableDate) {
      setDateError("Please choose a date.");
      return;
    }
    if (unavailableDates.includes(newUnavailableDate)) {
      setDateError("This date is already marked unavailable.");
      return;
    }
    setUnavailableDates((prev) => [...prev, newUnavailableDate].sort());
    setNewUnavailableDate("");
    setDateError("");
  };

  const handleRemoveUnavailableDate = (dateStr) => {
    setUnavailableDates((prev) => prev.filter((d) => d !== dateStr));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setScheduleError("");

    for (const entry of weeklySchedule) {
      if (entry.isAvailable && entry.endTime <= entry.startTime) {
        const dayName =
          DISPLAY_DAYS.find((d) => d.dayOfWeek === entry.dayOfWeek)?.label ||
          "Selected day";
        setScheduleError(
          `${dayName}: End time must be later than start time.`
        );
        return;
      }
    }

    setIsSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      showToast({
        title: "Availability saved (Mock)",
        message: `Weekly schedule and unavailable dates updated (${timezone}).`,
        tone: "success",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal">
            Schedule Configuration
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-navy">
            Availability management
          </h1>
          <p className="mt-1 text-xs text-charcoal">
            Customer appointment slots are generated from your active weekly
            hours and service durations.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="navy">Timezone: {timezone}</Badge>
        </div>
      </section>

      <section className="bg-surface border border-mist rounded-md p-6 space-y-4">
        <div className="pb-3 border-b border-mist">
          <h2 className="font-display text-lg font-semibold text-navy">
            Weekly schedule (Saturday – Friday)
          </h2>
        </div>

        {scheduleError && (
          <div
            role="alert"
            className="bg-danger-bg border border-danger/25 text-danger text-sm rounded-md px-4 py-3"
          >
            {scheduleError}
          </div>
        )}

        <div className="divide-y divide-mist">
          {DISPLAY_DAYS.map((day) => {
            const entry = weeklySchedule.find(
              (item) => item.dayOfWeek === day.dayOfWeek
            );
            return (
              <div
                key={day.dayOfWeek}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="w-40">
                  <Checkbox
                    label={day.label}
                    checked={Boolean(entry?.isAvailable)}
                    onChange={(e) =>
                      updateDay(day.dayOfWeek, {
                        isAvailable: e.target.checked,
                      })
                    }
                  />
                </div>

                {entry?.isAvailable ? (
                  <div className="flex items-center gap-3">
                    <Input
                      type="time"
                      aria-label={`${day.label} start time`}
                      value={entry.startTime}
                      onChange={(e) =>
                        updateDay(day.dayOfWeek, { startTime: e.target.value })
                      }
                    />
                    <span className="text-xs text-charcoal">to</span>
                    <Input
                      type="time"
                      aria-label={`${day.label} end time`}
                      value={entry.endTime}
                      onChange={(e) =>
                        updateDay(day.dayOfWeek, { endTime: e.target.value })
                      }
                    />
                  </div>
                ) : (
                  <span className="text-xs text-charcoal/75">
                    Unavailable all day
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-surface border border-mist rounded-md p-6 space-y-4">
        <div className="pb-3 border-b border-mist">
          <h2 className="font-display text-lg font-semibold text-navy">
            Unavailable dates
          </h2>
          <p className="text-xs text-charcoal mt-0.5">
            Block public holidays or personal off-days (`YYYY-MM-DD`).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end max-w-md">
          <div className="flex-1 w-full">
            <Input
              label="Select date"
              type="date"
              value={newUnavailableDate}
              onChange={(e) => {
                setNewUnavailableDate(e.target.value);
                if (dateError) setDateError("");
              }}
              error={dateError}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-10"
            onClick={handleAddUnavailableDate}
          >
            Add Date
          </Button>
        </div>

        {unavailableDates.length === 0 ? (
          <p className="text-sm text-charcoal">No unavailable dates added.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {unavailableDates.map((dateStr) => (
              <span
                key={dateStr}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-warm-white border border-mist rounded-sm text-xs font-mono text-navy"
              >
                <span>{dateStr}</span>
                <button
                  type="button"
                  aria-label={`Remove ${dateStr}`}
                  onClick={() => handleRemoveUnavailableDate(dateStr)}
                  className="text-danger hover:underline cursor-pointer"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" isLoading={isSaving}>
          Save Availability
        </Button>
      </div>
    </form>
  );
}

