"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/forms/Input";
import { useToast } from "@/components/common/Toast";
import { useAuth } from "@/providers/AuthProvider";
import { getFieldErrors } from "@/lib/errors";
import { isValidPassword } from "@/utils/validators";

/**
 * Reusable password-change form connected to PATCH /api/v1/auth/change-password.
 */
export function ChangePasswordSection() {
  const { changePassword } = useAuth();
  const { showToast } = useToast();
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values) => {
    setFormError("");
    setIsSaving(true);

    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      reset();
      showToast({
        title: "Password updated",
        message: "Your password has been changed and your session refreshed.",
        tone: "success",
      });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        setError(field, { message });
      });
      setFormError(
        err?.message || "Unable to update password. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="bg-surface border border-mist rounded-md p-6">
      <h2 className="font-display text-lg font-semibold text-navy mb-1">
        Account Security
      </h2>
      <p className="text-sm text-charcoal mb-5">
        Change your password to keep your account secure. Changing your
        password invalidates other active sessions.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="bg-danger-bg border border-danger/25 text-danger text-sm rounded-md px-4 py-3"
          >
            {formError}
          </div>
        )}

        <div className="max-w-md">
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            required
            error={errors.currentPassword?.message}
            {...register("currentPassword", {
              required: "Current password is required.",
            })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            required
            error={errors.newPassword?.message}
            {...register("newPassword", {
              required: "New password is required.",
              validate: (val) =>
                isValidPassword(val) ||
                "New password must be at least 8 characters.",
            })}
          />

          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            required
            error={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Please confirm your new password.",
              validate: (val) =>
                val === getValues("newPassword") || "Passwords do not match.",
            })}
          />
        </div>

        <div className="pt-2 flex justify-end">
          <Button type="submit" variant="primary" isLoading={isSaving}>
            Update Password
          </Button>
        </div>
      </form>
    </section>
  );
}

