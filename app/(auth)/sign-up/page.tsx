"use client";

import { SignUpForm } from "@convex-dev/auth/react";
import Link from "next/link";

/**
 * Sign Up Page
 * Convex built-in authentication
 */
export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center animate-slide-in-from-top">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Job Magnet
          </h1>
          <p className="mt-2 text-muted-foreground">
            Create your account and start tracking applications.
          </p>
        </div>

        <div className="animate-scale-in bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-8">
          <SignUpForm />

          <div className="mt-6 text-center text-sm">
            <p className="text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="text-purple-600 hover:text-purple-700 font-medium"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
