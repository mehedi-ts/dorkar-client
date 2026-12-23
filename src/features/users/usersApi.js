import { apiClient } from "@/lib/apiClient";

export const MAX_PROFILE_IMAGE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_PROFILE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

/**
 * Validates a selected image file against backend upload limits (JPEG/PNG/WebP, max 2 MB).
 */
export function validateProfileImageFile(file) {
  if (!file) {
    return "Please select an image file.";
  }
  if (!ALLOWED_PROFILE_IMAGE_TYPES.includes(file.type)) {
    return "Only JPEG, PNG, and WebP images are allowed.";
  }
  if (file.size > MAX_PROFILE_IMAGE_BYTES) {
    return "Image size must not exceed 2 MB.";
  }
  return "";
}

/**
 * Fetches authenticated user's profile from GET /api/v1/users/me.
 */
export async function fetchMyProfile(client = apiClient) {
  const response = await client.get("/users/me");
  return response?.data?.user || null;
}

/**
 * Updates authenticated user's profile via PATCH /api/v1/users/me.
 * Only forwards allowed editable fields.
 */
export async function updateMyProfile(payload, client = apiClient) {
  const body = {};

  if (payload.name !== undefined) {
    body.name = String(payload.name).trim();
  }
  if (payload.phone !== undefined) {
    body.phone = String(payload.phone).trim();
  }
  if (payload.address && typeof payload.address === "object") {
    body.address = {
      street: String(payload.address.street || "").trim(),
      area: String(payload.address.area || "").trim(),
      city: String(payload.address.city || "").trim(),
      postalCode: String(payload.address.postalCode || "").trim(),
    };
  }
  if (payload.providerProfile && typeof payload.providerProfile === "object") {
    const pp = {};
    if (payload.providerProfile.businessName !== undefined) {
      pp.businessName = String(payload.providerProfile.businessName).trim();
    }
    if (payload.providerProfile.bio !== undefined) {
      pp.bio = String(payload.providerProfile.bio).trim();
    }
    if (payload.providerProfile.experienceYears !== undefined) {
      pp.experienceYears = Number(payload.providerProfile.experienceYears);
    }
    if (Array.isArray(payload.providerProfile.serviceAreas)) {
      pp.serviceAreas = payload.providerProfile.serviceAreas
        .map((area) => String(area || "").trim().toLowerCase())
        .filter(Boolean);
    }
    body.providerProfile = pp;
  }

  const response = await client.patch("/users/me", body);
  return response?.data?.user || null;
}

/**
 * Uploads and replaces authenticated user's profile image via PATCH /api/v1/users/me/image.
 */
export async function uploadMyProfileImage(file, client = apiClient) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await client.patch("/users/me/image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response?.data?.user || null;
}

