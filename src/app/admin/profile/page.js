"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Badge, Button, Input, useToast } from "@/components";
import { ChangePasswordSection } from "@/components/auth/ChangePasswordSection";
import { useAuth } from "@/providers/AuthProvider";
import { formatAppointmentDate } from "@/utils/formatDate";

export default function AdminProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [profileState, setProfileState] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: profileState,
  });

  const initials = (profileState.name || "A")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const onSubmit = async (values) => {
    setIsSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      setProfileState((prev) => ({
        ...prev,
        name: values.name.trim(),
        phone: values.phone.trim(),
      }));
      showToast({
        title: "Admin profile updated (Mock)",
        message: "Your profile details have been saved locally.",
        tone: "success",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {user?.image?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image.url}
              alt={profileState.name || "Admin avatar"}
              className="h-16 w-16 rounded-full object-cover border border-mist"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-navy text-warm-white flex items-center justify-center text-lg font-semibold">
              {initials}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-bold text-navy">
                {profileState.name}
              </h1>
              <Badge variant="gold">Administrator</Badge>
            </div>
            <p className="text-sm text-charcoal">{profileState.email}</p>
            <p className="text-xs text-charcoal/80 mt-0.5">
              Account created: {formatAppointmentDate(user?.createdAt)}
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            showToast({
              title: "Image Upload (Mock)",
              message:
                "Cloudinary profile photo upload will connect via PATCH /users/me/image.",
              tone: "info",
            })
          }
        >
          Change Photo
        </Button>
      </section>

      <section className="bg-surface border border-mist rounded-md p-6">
        <div className="pb-4 border-b border-mist">
          <h2 className="font-display text-lg font-semibold text-navy">
            Edit administrator profile
          </h2>
          <p className="text-xs text-charcoal mt-0.5">
            Role and account status cannot be modified from personal profile
            settings.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full name"
              required
              error={errors.name?.message}
              {...register("name", {
                required: "Full name is required.",
                validate: (val) =>
                  val.trim().length >= 2 ||
                  "Name must be at least 2 characters.",
              })}
            />

            <Input
              label="Email address"
              type="email"
              disabled
              helperText="Email cannot be changed from profile settings."
              {...register("email")}
            />
          </div>

          <div className="max-w-sm">
            <Input
              label="Phone number"
              placeholder="e.g. 01711000003"
              error={errors.phone?.message}
              {...register("phone", {
                validate: (val) =>
                  !val.trim() ||
                  val.trim().length >= 10 ||
                  "Please enter a valid phone number.",
              })}
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Save Profile
            </Button>
          </div>
        </form>
      </section>

      <ChangePasswordSection />
    </div>
  );
}

