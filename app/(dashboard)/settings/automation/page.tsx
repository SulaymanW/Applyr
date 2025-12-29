"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { AutomationSettingsForm } from "@/components/settings/automation-settings-form";

/**
 * Automation Settings Page
 * Allows users to configure their job scraping and automation preferences
 */
export default function AutomationSettingsPage() {
  const { user, isLoaded } = useUser();

  // Get Convex user from Clerk ID
  const convexUser = useQuery(
    api.users.getUserByClerkId,
    isLoaded && user ? { clerkId: user.id } : "skip"
  );

  // Get automation settings
  const settings = useQuery(
    api.automationSettings.getSettings,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  // Show loading state
  if (!isLoaded || !convexUser || settings === undefined) {
    return <LoadingPage text="Loading automation settings..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automation Settings"
        description="Configure job scraping, AI matching, and automation preferences"
      />

      {/* Settings Form */}
      <div className="max-w-2xl">
        <AutomationSettingsForm
          userId={convexUser._id}
          initialSettings={settings || undefined}
        />
      </div>
    </div>
  );
}
