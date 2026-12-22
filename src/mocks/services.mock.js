import { SERVICE_STATUS } from "@/constants/statuses";

export const mockServices = [
  {
    _id: "65b000000000000000000001",
    providerId: "65a000000000000000000002",
    title: "Home Deep Cleaning",
    slug: "home-deep-cleaning-001",
    description:
      "Thorough apartment deep cleaning covering kitchen, bathrooms, floors, and living spaces.",
    category: "Cleaning",
    price: 250000,
    currency: "BDT",
    duration: 120,
    images: [
      {
        url: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800",
        publicId: "dorkar/services/mock_cleaning_1",
      },
    ],
    serviceAreas: ["Dhanmondi", "Mohammadpur", "Banani"],
    status: SERVICE_STATUS.ACTIVE,
    createdAt: "2026-02-01T10:00:00.000Z",
  },
  {
    _id: "65b000000000000000000002",
    providerId: "65a000000000000000000002",
    title: "Split AC Servicing & Gas Check",
    slug: "split-ac-servicing-002",
    description:
      "Complete indoor/outdoor unit jet wash, filter cleaning, and refrigerant pressure inspection.",
    category: "AC Repair",
    price: 150000,
    currency: "BDT",
    duration: 90,
    images: [
      {
        url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800",
        publicId: "dorkar/services/mock_ac_1",
      },
    ],
    serviceAreas: ["Dhanmondi", "Banani", "Gulshan"],
    status: SERVICE_STATUS.ACTIVE,
    createdAt: "2026-02-03T10:00:00.000Z",
  },
];

