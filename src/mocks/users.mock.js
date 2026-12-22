import { ROLES } from "@/constants/roles";
import { USER_STATUS } from "@/constants/statuses";

export const mockUsers = [
  {
    _id: "65a000000000000000000001",
    name: "Nadia Rahman",
    email: "nadia@example.com",
    phone: "01711000001",
    role: ROLES.CUSTOMER,
    status: USER_STATUS.ACTIVE,
    image: {
      url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
      publicId: "dorkar/users/mock_customer_1",
    },
    address: {
      street: "House 14, Road 6",
      area: "Dhanmondi",
      city: "Dhaka",
      postalCode: "1209",
    },
    createdAt: "2026-01-10T08:00:00.000Z",
  },
  {
    _id: "65a000000000000000000002",
    name: "Karim Ahmed",
    email: "karim@example.com",
    phone: "01711000002",
    role: ROLES.PROVIDER,
    status: USER_STATUS.ACTIVE,
    image: {
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
      publicId: "dorkar/users/mock_provider_1",
    },
    address: {
      street: "Road 27",
      area: "Dhanmondi",
      city: "Dhaka",
      postalCode: "1209",
    },
    providerProfile: {
      businessName: "Dhaka Home Care",
      bio: "Certified residential cleaning, electrical, and AC maintenance specialist.",
      experienceYears: 6,
      serviceAreas: ["Dhanmondi", "Mohammadpur", "Banani"],
    },
    createdAt: "2026-01-05T08:00:00.000Z",
  },
  {
    _id: "65a000000000000000000003",
    name: "Tariq Hasan",
    email: "admin@dorkar.com",
    phone: "01711000003",
    role: ROLES.ADMIN,
    status: USER_STATUS.ACTIVE,
    image: {
      url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
      publicId: "dorkar/users/mock_admin_1",
    },
    createdAt: "2026-01-01T08:00:00.000Z",
  },
];

