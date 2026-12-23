"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Badge,
  Button,
  ErrorState,
  Input,
  Skeleton,
  Textarea,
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

export default function ProviderProfilePage() {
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
      businessName: "",
      name: "",
      phone: "",
      experienceYears: "0",
      bio: "",
      serviceAreasText: "",
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        businessName: profile.providerProfile?.businessName || "",
        name: profile.name || "",
        phone: profile.phone || "",
        experienceYears: String(
          profile.providerProfile?.experienceYears ?? 0
        ),
        bio: profile.providerProfile?.bio || "",
        serviceAreasText:
          profile.providerProfile?.serviceAreas?.join(", ") || "",
      });
    }
  }, [profile, reset]);

  if (isLoading) {
    return (
      <div
        className="space-y-6"
        aria-busy="true"
        aria-label="Loading provider profile"
      >
        <Skeleton className="h-28 w-full rounded-md" />
        <Skeleton className="h-96 w-full rounded-md" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Unable to load provider profile"
        message={error?.message || "We could not fetch your provider profile."}
        onRetry={refetch}
      />
    );
  }

  const providerProfile = profile?.providerProfile || {};
  const displayName = providerProfile.businessName || profile?.name || "Provider";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const averageRating = providerProfile.averageRating ?? 0;
  const totalReviews = providerProfile.totalReviews ?? 0;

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

    const parsedAreas = values.serviceAreasText
      .split(",")
      .map(normalizeAreaText)
      .filter(Boolean);

    if (parsedAreas.length === 0) {
      setError("serviceAreasText", {
        message: "Enter at least one valid service area.",
      });
      return;
    }

    try {
      await updateProfileMutation.mutateAsync({
        name: values.name.trim(),
        phone: values.phone.trim(),
        providerProfile: {
          businessName: values.businessName.trim(),
          experienceYears: Number(values.experienceYears) || 0,
          bio: values.bio.trim(),
          serviceAreas: parsedAreas,
        },
      });

      showToast({
        title: "Provider profile updated",
        message: "Your business details and service areas have been saved.",
        tone: "success",
      });
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        const mappedField =
          field === "providerProfile.serviceAreas"
            ? "serviceAreasText"
            : field.startsWith("providerProfile.")
              ? field.replace("providerProfile.", "")
              : field;
        setError(mappedField, { message });
      });
      setFormError(
        err?.message || "Unable to save provider profile. Please try again."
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
              alt={profile.name || "Provider avatar"}
              className="h-16 w-16 rounded-full object-cover border border-mist"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-navy text-warm-white flex items-center justify-center text-lg font-semibold">
              {initials}
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl font-bold text-navy">
                {displayName}
              </h1>
              <Badge variant="teal">Service Provider</Badge>
              <Badge variant="neutral">
                ★ {Number(averageRating).toFixed(1)} ({totalReviews}{" "}
                {totalReviews === 1 ? "review" : "reviews"})
              </Badge>
            </div>
            <p className="text-sm text-charcoal">
              {profile?.name} · {providerProfile.experienceYears ?? 0} yrs
              experience
            </p>
            <p className="text-xs text-charcoal/80 mt-0.5">
              Areas:{" "}
              {providerProfile.serviceAreas?.length
                ? providerProfile.serviceAreas.join(", ")
                : "Not configured"}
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
            aria-label="Upload provider photo"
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
            Edit provider profile
          </h2>
          <p className="text-xs text-charcoal mt-0.5">
            Update your business details, experience, bio, and covered service
            areas.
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
              label="Business name"
              required
              error={errors.businessName?.message}
              {...register("businessName", {
                required: "Business name is required.",
              })}
            />
            <Input
              label="Provider full name"
              required
              error={errors.name?.message}
              {...register("name", {
                required: "Provider name is required.",
                validate: (val) =>
                  val.trim().length >= 2 ||
                  "Name must be at least 2 characters.",
              })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone number"
              placeholder="e.g. 01711000002"
              error={errors.phone?.message}
              {...register("phone", {
                validate: (val) =>
                  !val.trim() ||
                  val.trim().length >= 10 ||
                  "Please enter a valid phone number.",
              })}
            />
            <Input
              label="Years of experience"
              type="number"
              min="0"
              max="60"
              error={errors.experienceYears?.message}
              {...register("experienceYears", {
                validate: (val) => {
                  const num = Number(val);
                  return (
                    (Number.isInteger(num) && num >= 0) ||
                    "Experience must be a non-negative integer."
                  );
                },
              })}
            />
          </div>

          <Textarea
            label="Bio"
            rows={4}
            placeholder="Describe your experience, certifications, and service standards."
            error={errors.bio?.message}
            {...register("bio")}
          />

          <Input
            label="Service areas (comma-separated)"
            placeholder="e.g. Dhanmondi, Mohammadpur, Banani"
            helperText="Normalized by trimming whitespace and case-insensitive matching (PD-03)."
            required
            error={errors.serviceAreasText?.message}
            {...register("serviceAreasText", {
              required: "At least one service area is required.",
              validate: (val) =>
                val
                  .split(",")
                  .map(normalizeAreaText)
                  .filter(Boolean).length > 0 ||
                "Enter at least one valid area.",
            })}
          />

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              isLoading={updateProfileMutation.isPending}
              disabled={updateProfileMutation.isPending}
            >
              Save Profile
            </Button>
          </div>
        </form>
      </section>

      <ChangePasswordSection />
    </div>
  );
}
