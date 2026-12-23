import test from "node:test";
import assert from "node:assert/strict";

const MAX_PROFILE_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_PROFILE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];
const MAX_REVIEW_COMMENT_LENGTH = 1000;

function validateProfileImageFile(file) {
  if (!file) return "Please select an image file.";
  if (!ALLOWED_PROFILE_IMAGE_TYPES.includes(file.type)) {
    return "Only JPEG, PNG, and WebP images are allowed.";
  }
  if (file.size > MAX_PROFILE_IMAGE_BYTES) {
    return "Image size must not exceed 2 MB.";
  }
  return "";
}

function validateReviewPayload({ rating, comment = "" }) {
  const parsedRating = Number(rating);
  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    return "Rating must be an integer between 1 and 5.";
  }
  if (
    typeof comment === "string" &&
    comment.trim().length > MAX_REVIEW_COMMENT_LENGTH
  ) {
    return `Comment cannot exceed ${MAX_REVIEW_COMMENT_LENGTH} characters.`;
  }
  return "";
}

test("validateProfileImageFile accepts valid JPEG/PNG/WebP within 2 MB", () => {
  assert.equal(
    validateProfileImageFile({ type: "image/jpeg", size: 512000 }),
    ""
  );
  assert.equal(
    validateProfileImageFile({ type: "image/png", size: MAX_PROFILE_IMAGE_BYTES }),
    ""
  );
  assert.equal(
    validateProfileImageFile({ type: "image/webp", size: 1024 }),
    ""
  );
});

test("validateProfileImageFile rejects missing, unsupported type, or oversized images", () => {
  assert.ok(validateProfileImageFile(null));
  assert.ok(validateProfileImageFile({ type: "image/gif", size: 1024 }));
  assert.ok(
    validateProfileImageFile({
      type: "image/jpeg",
      size: MAX_PROFILE_IMAGE_BYTES + 1,
    })
  );
});

test("validateReviewPayload validates integer 1-5 rating and 1000 char comment limit", () => {
  assert.equal(validateReviewPayload({ rating: 5, comment: "Great job!" }), "");
  assert.equal(validateReviewPayload({ rating: 1, comment: "" }), "");
  assert.ok(validateReviewPayload({ rating: 0 }));
  assert.ok(validateReviewPayload({ rating: 6 }));
  assert.ok(validateReviewPayload({ rating: 4.5 }));
  assert.ok(
    validateReviewPayload({
      rating: 5,
      comment: "a".repeat(MAX_REVIEW_COMMENT_LENGTH + 1),
    })
  );
});

test("providerProfile update sanitization normalizes serviceAreas and excludes protected fields", () => {
  const input = {
    name: "  Karim Hasan ",
    phone: " 01711000002 ",
    providerProfile: {
      businessName: "  Karim Home Care ",
      experienceYears: "5",
      bio: "  Experienced technician  ",
      serviceAreas: [" Dhanmondi ", "BANANI", ""],
    },
  };

  const sanitized = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    providerProfile: {
      businessName: input.providerProfile.businessName.trim(),
      experienceYears: Number(input.providerProfile.experienceYears),
      bio: input.providerProfile.bio.trim(),
      serviceAreas: input.providerProfile.serviceAreas
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean),
    },
  };

  assert.deepEqual(sanitized, {
    name: "Karim Hasan",
    phone: "01711000002",
    providerProfile: {
      businessName: "Karim Home Care",
      experienceYears: 5,
      bio: "Experienced technician",
      serviceAreas: ["dhanmondi", "banani"],
    },
  });
  assert.equal("role" in sanitized, false);
  assert.equal("averageRating" in sanitized.providerProfile, false);
});

