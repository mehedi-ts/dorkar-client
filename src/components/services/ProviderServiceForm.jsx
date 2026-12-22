"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  Button,
  Input,
  Select,
  Textarea,
  useToast,
} from "@/components";
import { SERVICE_CATEGORIES } from "@/constants/categories";
import { SERVICE_STATUS } from "@/constants/statuses";
import { ROUTES } from "@/constants/routes";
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
  const [isSubmittingMock, setIsSubmittingMock] = useState(false);

  const [imageUrls, setImageUrls] = useState(() =>
    initialService?.images?.length
      ? initialService.images.map((img) => img.url)
      : [
          "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&h=600&q=80",
        ]
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [imageError, setImageError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: initialService?.title || "",
      category: initialService?.category || "",
      description: initialService?.description || "",
      priceBdt: initialService?.price ? String(initialService.price / 100) : "",
      duration: initialService?.duration ? String(initialService.duration) : "60",
      serviceAreasText: initialService?.serviceAreas?.join(", ") || "Dhanmondi",
      status: initialService?.status || SERVICE_STATUS.ACTIVE,
    },
  });

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      setImageError("Please enter a valid image URL starting with http(s)://.");
      return;
    }
    setImageUrls((prev) => [...prev, trimmed]);
    setNewImageUrl("");
    setImageError("");
  };

  const handleRemoveImage = (index) => {
    setImageUrls((prev) => prev.filter((_, idx) => idx !== index));
  };

  const onSubmit = async (values) => {
    if (imageUrls.length === 0) {
      setImageError("Please include at least one service image.");
      return;
    }

    const parsedAreas = values.serviceAreasText
      .split(",")
      .map(normalizeAreaText)
      .filter(Boolean);

    if (parsedAreas.length === 0) {
      return;
    }

    setIsSubmittingMock(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));

      showToast({
        title:
          mode === "edit"
            ? "Service updated (Mock)"
            : "Service created (Mock)",
        message: `"${values.title.trim()}" saved in frontend mock state.`,
        tone: "success",
      });
      router.push(ROUTES.PROVIDER.SERVICES);
    } finally {
      setIsSubmittingMock(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="bg-surface border border-mist rounded-md p-6 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Service title"
          placeholder="e.g. Home Deep Cleaning"
          required
          error={errors.title?.message}
          {...register("title", {
            required: "Service title is required.",
            validate: (val) =>
              val.trim().length >= 3 ||
              "Title must be at least 3 characters.",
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
          label="Price (BDT ৳)"
          type="number"
          min="1"
          step="1"
          placeholder="e.g. 2500"
          helperText="Stored in integer minor units (×100)."
          required
          error={errors.priceBdt?.message}
          {...register("priceBdt", {
            required: "Price is required.",
            validate: (val) => {
              const num = Number(val);
              return (
                (Number.isFinite(num) && num > 0) ||
                "Price must be greater than 0."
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

        <Select
          label="Publication status"
          placeholder=""
          options={STATUS_OPTIONS}
          required
          {...register("status")}
        />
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
              In production, images upload to Cloudinary via{" "}
              <span className="font-mono">POST /services/upload-image</span>.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              showToast({
                title: "Cloudinary Upload (Mock)",
                message:
                  "Direct file upload to Cloudinary will connect in Phase 7/11.",
                tone: "info",
              })
            }
          >
            Upload Image (Mock)
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1">
            <Input
              placeholder="Paste image URL (https://...)"
              value={newImageUrl}
              onChange={(e) => {
                setNewImageUrl(e.target.value);
                if (imageError) setImageError("");
              }}
              error={imageError}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-10"
            onClick={handleAddImageUrl}
          >
            Add URL
          </Button>
        </div>

        {imageUrls.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {imageUrls.map((url, index) => (
              <div
                key={`${url}-${index}`}
                className="border border-mist rounded-md overflow-hidden bg-warm-white"
              >
                <div className="aspect-[4/3] bg-mist/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Service preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2 flex justify-end">
                  <button
                    type="button"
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
          onClick={() => router.push(ROUTES.PROVIDER.SERVICES)}
        >
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isSubmittingMock}>
          {mode === "edit" ? "Save Changes" : "Publish Service"}
        </Button>
      </div>
    </form>
  );
}

