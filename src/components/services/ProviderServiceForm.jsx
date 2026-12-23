"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  Button,
  Input,
  Select,
  Textarea,
  useToast,
} from "@/components";
import { env } from "@/config/env";
import { SERVICE_CATEGORIES } from "@/constants/categories";
import { SERVICE_STATUS } from "@/constants/statuses";
import { ROUTES } from "@/constants/routes";
import { getFieldErrors } from "@/lib/errors";
import {
  buildCreateServicePayload,
  buildUpdateServicePayload,
  majorToMinorUnits,
  minorToMajorString,
} from "@/features/services/servicesParams";
import {
  useCreateProviderServiceMutation,
  useUpdateProviderServiceMutation,
  useUploadProviderServiceImageMutation,
} from "@/features/services/useServiceQueries";
import { validateProfileImageFile } from "@/features/users/usersApi";
import { normalizeAreaText } from "@/utils/normalizeText";

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const STATUS_OPTIONS = [
  { value: SERVICE_STATUS.ACTIVE, label: "Active (Visible to customers)" },
  { value: SERVICE_STATUS.INACTIVE, label: "Inactive (Hidden from catalog)" },
];

export function ProviderServiceForm({ initialService = null, mode = "create" }) {
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const createMutation = useCreateProviderServiceMutation();
  const updateMutation = useUpdateProviderServiceMutation();
  const uploadImageMutation = useUploadProviderServiceImageMutation();

  const [images, setImages] = useState(() =>
    Array.isArray(initialService?.images) ? initialService.images : []
  );
  const [imageError, setImageError] = useState("");
  const [formError, setFormError] = useState("");

  const activeCurrency = (
    initialService?.currency ||
    env.currency ||
    "BDT"
  ).toUpperCase();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initialService?.title || "",
      category: initialService?.category || "",
      description: initialService?.description || "",
      priceMajor:
        initialService?.price !== undefined
          ? minorToMajorString(initialService.price)
          : "",
      duration: initialService?.duration
        ? String(initialService.duration)
        : "60",
      serviceAreasText: initialService?.serviceAreas?.join(", ") || "",
      status: initialService?.status || SERVICE_STATUS.ACTIVE,
    },
  });

  const isBusy =
    createMutation.isPending ||
    updateMutation.isPending ||
    uploadImageMutation.isPending;

  const handleImageUpload = async (event) => {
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
      const asset = await uploadImageMutation.mutateAsync(file);
      if (!asset?.url || !asset?.publicId) {
        throw new Error("Image upload did not return asset metadata.");
      }
      setImages((prev) => [
        ...prev,
        { url: asset.url, publicId: asset.publicId },
      ]);
      showToast({
        title: "Image uploaded",
        message: "Service image uploaded to Cloudinary.",
        tone: "success",
      });
    } catch (err) {
      setImageError(
        err?.message || "Unable to upload service image. Please try again."
      );
    }
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const onSubmit = async (values) => {
    if (isBusy) return;
    setFormError("");
    setImageError("");

    if (images.length === 0) {
      setImageError("Please upload at least one service image.");
      return;
    }

    const priceMinor = majorToMinorUnits(values.priceMajor);
    if (priceMinor === null || priceMinor < 1) {
      setError("priceMajor", {
        message: "Enter a valid positive price (up to 2 decimal places).",
      });
      return;
    }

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
      if (mode === "edit" && initialService?._id) {
        const payload = buildUpdateServicePayload({
          title: values.title,
          description: values.description,
          category: values.category,
          priceMinor,
          currency: activeCurrency,
          duration: values.duration,
          images,
          serviceAreas: parsedAreas,
          status: values.status,
        });

        await updateMutation.mutateAsync({
          serviceId: initialService._id,
          payload,
        });

        showToast({
          title: "Service updated",
          message: `"${payload.title}" has been updated.`,
          tone: "success",
        });
      } else {
        const payload = buildCreateServicePayload({
          title: values.title,
          description: values.description,
          category: values.category,
          priceMinor,
          currency: activeCurrency,
          duration: values.duration,
          images,
          serviceAreas: parsedAreas,
        });

        await createMutation.mutateAsync(payload);

        showToast({
          title: "Service published",
          message: `"${payload.title}" is now live in the service catalog.`,
          tone: "success",
        });
      }

      router.push(ROUTES.PROVIDER.SERVICES);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      Object.entries(fieldErrors).forEach(([field, message]) => {
        const mappedField =
          field === "price"
            ? "priceMajor"
            : field === "serviceAreas"
              ? "serviceAreasText"
              : field;
        setError(mappedField, { message });
      });
      setFormError(
        err?.message || "Unable to save service. Please check your inputs."
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="bg-surface border border-mist rounded-md p-6 space-y-5"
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
          label="Service title"
          placeholder="e.g. Home Deep Cleaning"
          required
          error={errors.title?.message}
          {...register("title", {
            required: "Service title is required.",
            validate: (val) =>
              val.trim().length >= 3 || "Title must be at least 3 characters.",
          })}
        />

        <Select
          label="Category"
          placeholder="Select a category"
          options={CATEGORY_OPTIONS}
          required
          error={errors.category?.message}
          {...register("category", {
            required: "Please select a category.",
          })}
        />
      </div>

      <Textarea
        label="Description"
        placeholder="Describe what is included, tools brought, and any preparation notes."
        rows={4}
        required
        error={errors.description?.message}
        {...register("description", {
          required: "Service description is required.",
          validate: (val) =>
            val.trim().length >= 15 ||
            "Description must be at least 15 characters.",
        })}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label={`Price (${activeCurrency})`}
          type="text"
          inputMode="decimal"
          placeholder="e.g. 2500"
          helperText="Converted to integer minor units."
          required
          error={errors.priceMajor?.message}
          {...register("priceMajor", {
            required: "Price is required.",
            validate: (val) => {
              const minor = majorToMinorUnits(val);
              return (
                (minor !== null && minor >= 1) ||
                "Enter a valid positive price."
              );
            },
          })}
        />

        <Input
          label="Duration (minutes)"
          type="number"
          min="15"
          step="15"
          placeholder="e.g. 120"
          required
          error={errors.duration?.message}
          {...register("duration", {
            required: "Duration is required.",
            validate: (val) => {
              const num = Number(val);
              return (
                (Number.isInteger(num) && num >= 15) ||
                "Duration must be at least 15 minutes."
              );
            },
          })}
        />

        {mode === "edit" ? (
          <Select
            label="Publication status"
            placeholder=""
            options={STATUS_OPTIONS}
            required
            {...register("status")}
          />
        ) : (
          <Input
            label="Initial status"
            value="Active (Published on creation)"
            disabled
          />
        )}
      </div>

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
            "Enter at least one valid service area.",
        })}
      />

      <div className="space-y-3 pt-2 border-t border-mist">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-navy">
              Service images <span className="text-danger">*</span>
            </p>
            <p className="text-xs text-charcoal">
              JPEG, PNG, or WebP up to 2 MB. Uploaded securely via Cloudinary.
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              className="sr-only"
              aria-label="Upload service image"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={uploadImageMutation.isPending}
              disabled={uploadImageMutation.isPending}
              onClick={() => fileInputRef.current?.click()}
            >
              Upload Image
            </Button>
          </div>
        </div>

        {imageError && (
          <p role="alert" className="text-xs text-danger">
            {imageError}
          </p>
        )}

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {images.map((img, index) => (
              <div
                key={`${img.publicId || img.url}-${index}`}
                className="border border-mist rounded-md overflow-hidden bg-warm-white"
              >
                <div className="aspect-[4/3] bg-mist/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={`Service preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2 flex justify-end">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRemoveImage(index)}
                    className="text-xs text-danger hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-mist flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={() => router.push(ROUTES.PROVIDER.SERVICES)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={createMutation.isPending || updateMutation.isPending}
          disabled={isBusy}
        >
          {mode === "edit" ? "Save Changes" : "Publish Service"}
        </Button>
      </div>
    </form>
  );
}
