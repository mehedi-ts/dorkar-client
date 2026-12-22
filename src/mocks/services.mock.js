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
        url: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&h=600&q=80",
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
        url: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&h=600&q=80",
        publicId: "dorkar/services/mock_ac_1",
      },
    ],
    serviceAreas: ["Dhanmondi", "Banani", "Gulshan"],
    status: SERVICE_STATUS.ACTIVE,
    createdAt: "2026-02-03T10:00:00.000Z",
  },
  {
    _id: "65b000000000000000000003",
    providerId: "65a000000000000000000004",
    title: "Circuit Breaker & Wiring Inspection",
    slug: "circuit-breaker-wiring-inspection-003",
    description:
      "Full distribution board check, faulty switch replacement, and load balancing for apartments.",
    category: "Electrical",
    price: 120000,
    currency: "BDT",
    duration: 60,
    images: [
      {
        url: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&h=600&q=80",
        publicId: "dorkar/services/mock_electrical_1",
      },
    ],
    serviceAreas: ["Banani", "Gulshan", "Uttara"],
    status: SERVICE_STATUS.ACTIVE,
    createdAt: "2026-02-05T10:00:00.000Z",
  },
  {
    _id: "65b000000000000000000004",
    providerId: "65a000000000000000000004",
    title: "Kitchen & Bathroom Plumbing Repair",
    slug: "kitchen-bathroom-plumbing-repair-004",
    description:
      "Leak detection, tap and mixer replacement, sink drainage clearing, and water line fitting.",
    category: "Plumbing",
    price: 100000,
    currency: "BDT",
    duration: 60,
    images: [
      {
        url: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&h=600&q=80",
        publicId: "dorkar/services/mock_plumbing_1",
      },
    ],
    serviceAreas: ["Banani", "Gulshan", "Mirpur"],
    status: SERVICE_STATUS.ACTIVE,
    createdAt: "2026-02-06T10:00:00.000Z",
  },
  {
    _id: "65b000000000000000000005",
    providerId: "65a000000000000000000002",
    title: "Post-Renovation Sofa & Carpet Shampoo",
    slug: "post-renovation-sofa-carpet-shampoo-005",
    description:
      "Deep extraction cleaning for fabric sofas, rugs, and carpets after interior work.",
    category: "Cleaning",
    price: 180000,
    currency: "BDT",
    duration: 90,
    images: [
      {
        url: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&h=600&q=80",
        publicId: "dorkar/services/mock_sofa_1",
      },
    ],
    serviceAreas: ["Dhanmondi", "Mohammadpur"],
    status: SERVICE_STATUS.INACTIVE,
    createdAt: "2026-02-08T10:00:00.000Z",
  },
];

