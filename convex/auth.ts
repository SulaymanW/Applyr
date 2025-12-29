import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";

/**
 * Convex Authentication Configuration
 *
 * Using @convex-dev/auth for built-in authentication
 * Providers: Email/Password (can add OAuth providers later)
 */
export const { auth, signIn, signOut, store } = convexAuth({
  providers: [
    Password({
      // Optional: Customize email verification
      // verify: async (params) => {
      //   // Custom email verification logic
      //   return params.email.endsWith("@example.com");
      // },
    }),
  ],
});
