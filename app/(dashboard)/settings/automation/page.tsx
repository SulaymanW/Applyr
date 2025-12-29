"use client";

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
  // Get current user from Convex auth
  const currentUser = useQuery(api.users.getCurrentUser);

  // Get automation settings
  const settings = useQuery(
    api.automationSettings.getSettings,
    currentUser ? { userId: currentUser._id } : "skip"
  );

  // Show loading state
  if (!currentUser || settings === undefined) {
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
          userId={currentUser._id}
          initialSettings={settings || undefined}
        />
      </div>
    </div>
  );
}
