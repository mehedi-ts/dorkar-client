"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Badge, Button, Input, Textarea, useToast } from "@/components";
import { ChangePasswordSection } from "@/components/auth/ChangePasswordSection";
import { useAuth } from "@/providers/AuthProvider";
import { normalizeAreaText } from "@/utils/normalizeText";

export default function ProviderProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [profileState, setProfileState] = useState({
    businessName: user?.providerProfile?.businessName || "",
    name: user?.name || "",
    phone: user?.phone || "",
    experienceYears: String(user?.providerProfile?.experienceYears ?? 0),
    bio: user?.providerProfile?.bio || "",
    serviceAreasText:
      user?.providerProfile?.serviceAreas?.join(", ") || "Dhanmondi",
  });
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: profileState,
  });

  const initials = (profileState.businessName || profileState.name || "P")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const onSubmit = async (values) => {
    setIsSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const normalizedAreas = values.serviceAreasText
        .split(",")
        .map(normalizeAreaText)
        .filter(Boolean)
        .join(", ");

      setProfileState({
        businessName: values.businessName.trim(),
        name: values.name.trim(),
        phone: values.phone.trim(),
        experienceYears: String(Number(values.experienceYears) || 0),
        bio: values.bio.trim(),
        serviceAreasText: normalizedAreas,
      });

      showToast({
        title: "Provider profile updated (Mock)",
        message: "Your business details and service areas were saved locally.",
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
              alt={profileState.name || "Provider avatar"}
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
                {profileState.businessName || profileState.name}
              </h1>
              <Badge variant="teal">Service Provider</Badge>
            </div>
            <p className="text-sm text-charcoal">
              {profileState.name} · {profileState.experienceYears} yrs
              experience
            </p>
            <p className="text-xs text-charcoal/80 mt-0.5">
              Areas: {profileState.serviceAreasText}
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
            Edit provider profile
          </h2>
          <p className="text-xs text-charcoal mt-0.5">
            Maps to <span className="font-mono">PATCH /api/v1/users/me</span>{" "}
            (<span className="font-mono">providerProfile</span>) in Phase 11.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-5 space-y-5"
        >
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
                validate: (val) =>
                  Number(val) >= 0 || "Experience cannot be negative.",
              })}
            />
          </div>

          <Textarea
            label="Bio"
            rows={4}
            placeholder="Describe your experience, certifications, and service standards."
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

