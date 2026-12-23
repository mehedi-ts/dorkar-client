"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Badge,
  Button,
  ErrorState,
  Input,
  Skeleton,
  useToast,
} from "@/components";
import { ChangePasswordSection } from "@/components/auth/ChangePasswordSection";
import { getFieldErrors } from "@/lib/errors";
import {
  useMyProfileQuery,
  useUpdateMyProfileMutation,
  useUploadMyProfileImageMutation,
} from "@/features/users/useUserQueries";
import { validateProfileImageFile } from "@/features/users/usersApi";
import { normalizeAreaText } from "@/utils/normalizeText";

export default function CustomerProfilePage() {
  const { showToast } = useToast();
  const fileInputRef = useRef(null);
  const [formError, setFormError] = useState("");
  const [imageError, setImageError] = useState("");

  const {
    data: profile,
    isLoading,
    isError,
    error,
    refetch,
  } = useMyProfileQuery();

  const updateProfileMutation = useUpdateMyProfileMutation();
  const uploadImageMutation = useUploadMyProfileImageMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      street: "",
      area: "",
      city: "Dhaka",
      postalCode: "",
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        street: profile.address?.street || "",
        area: profile.address?.area || "",
        city: profile.address?.city || "Dhaka",
        postalCode: profile.address?.postalCode || "",
      });
    }
  }, [profile, reset]);

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading profile">
        <Skeleton className="h-28 w-full rounded-md" />
        <Skeleton className="h-80 w-full rounded-md" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Unable to load profile"
        description={error?.message || "We could not fetch your profile."}
        onRetry={refetch}
      />
    );
  }

  const displayName = profile?.name || "Customer";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploadImageMutation.isPending) return;

    const validationError = validateProfileImageFile(file);
    if (validationError) {
      setImageError(validationError);
      return;
    }

    setImageError("");
    try {
      await uploadImageMutation.mutateAsync(file);
      showToast({
        title: "Photo updated",
        message: "Your profile photo has been uploaded.",
        tone: "success",
      });
    } catch (err) {
      setImageError(
        err?.message || "Unable to upload profile image. Please try again."
      );
    }
  };

  const onSubmit = async (values) => {
    if (updateProfileMutation.isPending) return;
    setFormError("");

    try {
      await updateProfileMutation.mutateAsync({
        name: values.name.trim(),
        phone: values.phone.trim(),
        address: {
          street: values.street.trim(),
          area: normalizeAreaText(values.area || ""),
          city: values.city.trim(),
          postalCode: values.postalCode.trim(),
        },
      });
      showToast({
        title: "Profile updated",
        message: "Your contact and address details have been saved.",
        tone: "success",
      });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        const mappedField = field.startsWith("address.")
          ? field.replace("address.", "")
          : field;
        setError(mappedField, { message });
      });
      setFormError(
        err?.message || "Unable to save profile changes. Please try again."
      );
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-mist rounded-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {profile?.image?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.image.url}
              alt={displayName}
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
                {displayName}
              </h1>
              <Badge variant="teal">Customer</Badge>
            </div>
            <p className="text-sm text-charcoal">{profile?.email}</p>
            <p className="text-xs text-charcoal/80 mt-0.5">
              {profile?.address?.area ? `${profile.address.area}, ` : ""}
              {profile?.address?.city || "Dhaka"}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            className="sr-only"
            aria-label="Upload profile photo"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={uploadImageMutation.isPending}
            disabled={uploadImageMutation.isPending}
            onClick={() => fileInputRef.current?.click()}
          >
            Change Photo
          </Button>
          <p className="text-[11px] text-charcoal/80">
            JPEG, PNG, or WebP up to 2 MB
          </p>
          {imageError && (
            <p role="alert" className="text-xs text-danger">
              {imageError}
            </p>
          )}
        </div>
      </section>

      <section className="bg-surface border border-mist rounded-md p-6">
        <div className="pb-4 border-b border-mist">
          <h2 className="font-display text-lg font-semibold text-navy">
            Edit profile &amp; service address
          </h2>
          <p className="text-xs text-charcoal mt-0.5">
            Update your name, contact phone, and default service address.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-5 space-y-5"
        >
          {formError && (
            <div
              role="alert"
              className="bg-danger-bg border border-danger/25 text-danger text-sm rounded-md px-4 py-3"
            >
              {formError}
            </div>
          )}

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
              error={errors.street?.message}
              {...register("street")}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Area / Neighborhood"
              placeholder="e.g. Dhanmondi"
              error={errors.area?.message}
              {...register("area")}
            />
            <Input
              label="City"
              placeholder="e.g. Dhaka"
              error={errors.city?.message}
              {...register("city")}
            />
            <Input
              label="Postal code"
              placeholder="e.g. 1209"
              error={errors.postalCode?.message}
              {...register("postalCode")}
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              isLoading={updateProfileMutation.isPending}
              disabled={updateProfileMutation.isPending}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </section>

      <ChangePasswordSection />
    </div>
  );
}
