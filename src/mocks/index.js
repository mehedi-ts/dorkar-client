export { mockUsers } from "./users.mock";
export { mockServices } from "./services.mock";
export { mockProviderAvailability } from "./availability.mock";
export { mockBookings } from "./bookings.mock";
export { mockPayments } from "./payments.mock";
export { mockReviews } from "./reviews.mock";
export { mockCustomerFavourites } from "./favourites.mock";
export {
  mockCustomerDashboard,
  mockProviderDashboard,
  mockAdminDashboard,
} from "./dashboards.mock";

/**
 * Wraps mock data in the standardized API-SD.md Section 1.3 response envelope
 * with a configurable simulated network delay for testing loading states.
 */
export async function mockApiResponse(data, message = "Operation successful", delayMs = 250) {
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  return {
    success: true,
    message,
    data,
  };
}

