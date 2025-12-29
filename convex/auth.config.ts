/**
 * Auth configuration for Convex
 * This file configures the authentication providers available to clients
 */
export default {
  providers: [
    {
      // Password-based authentication
      domain: process.env.CONVEX_SITE_URL,
      applicationID: "convex",
    },
  ],
};
