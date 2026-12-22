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
      url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&h=256&q=80",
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
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&h=256&q=80",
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
    _id: "65a000000000000000000004",
    name: "Mahmudul Islam",
    email: "mahmudul@example.com",
    phone: "01711000004",
    role: ROLES.PROVIDER,
    status: USER_STATUS.ACTIVE,
    image: {
      url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&h=256&q=80",
      publicId: "dorkar/users/mock_provider_2",
    },
    address: {
      street: "Block C, Road 11",
      area: "Banani",
      city: "Dhaka",
      postalCode: "1213",
    },
    providerProfile: {
      businessName: "SafeLine Electrical & Plumbing",
      bio: "Licensed residential electrician and pipe-fitting technician serving North Dhaka.",
      experienceYears: 8,
      serviceAreas: ["Banani", "Gulshan", "Uttara"],
    },
    createdAt: "2026-01-06T08:00:00.000Z",
  },
  {
    _id: "65a000000000000000000005",
    name: "Farhana Yasmin",
    email: "farhana@example.com",
    phone: "01711000005",
    role: ROLES.PROVIDER,
    status: USER_STATUS.ACTIVE,
    image: {
      url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=256&h=256&q=80",
      publicId: "dorkar/users/mock_provider_3",
    },
    address: {
      street: "Sector 7, Road 4",
      area: "Uttara",
      city: "Dhaka",
      postalCode: "1230",
    },
    providerProfile: {
      businessName: "Shuddhota Home Services",
      bio: "Trained residential deep-cleaning and pest control team for apartments and offices.",
      experienceYears: 5,
      serviceAreas: ["Uttara", "Mirpur", "Bashundhara"],
    },
    createdAt: "2026-01-08T08:00:00.000Z",
  },
  {
    _id: "65a000000000000000000003",
    name: "Tariq Hasan",
    email: "admin@dorkar.com",
    phone: "01711000003",
    role: ROLES.ADMIN,
    status: USER_STATUS.ACTIVE,
    image: {
      url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&h=256&q=80",
      publicId: "dorkar/users/mock_admin_1",
    },
    createdAt: "2026-01-01T08:00:00.000Z",
  },
];

