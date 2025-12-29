/**
 * Test User for Development/Testing
 * Provides mock user data when authentication is disabled
 */

export const TEST_USER = {
  id: "test-user-001",
  clerkId: "clerk_test_user",
  email: "test@example.com",
  fullName: "Test User",
  imageUrl: "",
};

/**
 * Check if we're in test mode (development with no auth)
 */
export function isTestMode(): boolean {
  return process.env.NODE_ENV === "development";
}

/**
 * Get user ID - returns test user ID in dev mode if no real user
 */
export function getTestOrRealUserId(realUserId?: string): string {
  if (realUserId) return realUserId;
  if (isTestMode()) return TEST_USER.id;
  throw new Error("No user found and not in test mode");
}
