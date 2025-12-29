"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { SettingsForm } from "@/components/profile/settings-form";
import { toast } from "sonner";

/**
 * Settings Page
 * Allows users to configure application preferences and settings
 */
export default function SettingsPage() {
  const { signOut } = useAuthActions();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut();
      router.push("/sign-in");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
      throw error;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Customize your preferences and manage your account"
      />

      <SettingsForm onLogout={handleLogout} />
    </div>
  );
}
