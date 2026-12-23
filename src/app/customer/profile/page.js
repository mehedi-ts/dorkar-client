"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Badge, Button, Input, useToast } from "@/components";
import { ChangePasswordSection } from "@/components/auth/ChangePasswordSection";
import { useAuth } from "@/providers/AuthProvider";
import { normalizeAreaText } from "@/utils/normalizeText";

export default function CustomerProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [profileState, setProfileState] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    street: user?.address?.street || "",
    area: user?.address?.area || "",
    city: user?.address?.city || "Dhaka",
    postalCode: user?.address?.postalCode || "",
  });
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: profileState,
  });

  const initials = (profileState.name || "C")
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
        street: values.street.trim(),
        area: normalizeAreaText(values.area),
        city: values.city.trim(),
        postalCode: values.postalCode.trim(),
      }));
      showToast({
        title: "Profile updated (Mock)",
        message: "Your contact and address details have been saved locally.",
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
              alt={profileState.name || "Customer avatar"}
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
              <Badge variant="teal">Customer</Badge>
            </div>
            <p className="text-sm text-charcoal">{profileState.email}</p>
            <p className="text-xs text-charcoal/80 mt-0.5">
              {profileState.area ? `${profileState.area}, ` : ""}
              {profileState.city}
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
            Edit profile &amp; service address
          </h2>
          <p className="text-xs text-charcoal mt-0.5">
            Changes in this phase update frontend mock state only.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-5 space-y-5"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone number"
              placeholder="e.g. 01711000001"
              error={errors.phone?.message}
              {...register("phone", {
                validate: (val) =>
                  !val.trim() ||
                  val.trim().length >= 10 ||
                  "Please enter a valid phone number.",
              })}
            />
            <Input
              label="Street address"
              placeholder="e.g. House 14, Road 6"
              {...register("street")}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Area / Neighborhood"
              placeholder="e.g. Dhanmondi"
              {...register("area")}
            />
            <Input
              label="City"
              placeholder="e.g. Dhaka"
              {...register("city")}
            />
            <Input
              label="Postal code"
              placeholder="e.g. 1209"
              {...register("postalCode")}
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Save Changes
            </Button>
          </div>
        </form>
      </section>

      <ChangePasswordSection />
    </div>
  );
}

