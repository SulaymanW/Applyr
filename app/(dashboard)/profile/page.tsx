"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { ProfileForm, type ProfileFormValues } from "@/components/profile/profile-form";
import { toast } from "sonner";

/**
 * Profile Page
 * Allows users to view and edit their profile information
 */
export default function ProfilePage() {
  const { user } = useUser();
  const [isLoading, setIsLoading] = useState(false);

  // Get user from Convex
  const convexUser = useQuery(
    api.users.getUserByClerkId,
    user ? { clerkId: user.id } : "skip"
  );

  const updateUser = useMutation(api.users.updateUser);

  const handleSubmit = async (values: ProfileFormValues) => {
    if (!convexUser) return;

    setIsLoading(true);
    try {
      await updateUser({
        userId: convexUser._id,
        updates: {
          fullName: values.fullName,
          email: values.email,
          bio: values.bio,
          location: values.location,
          phone: values.phone,
          linkedinUrl: values.linkedinUrl,
          portfolioUrl: values.portfolioUrl,
        },
      });
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user || !convexUser) {
    return <LoadingPage text="Loading your profile..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your personal and professional information"
      />

      <ProfileForm
        initialValues={{
          fullName: convexUser.fullName || "",
          email: convexUser.email,
          bio: convexUser.bio,
          location: convexUser.location,
          phone: convexUser.phone,
          linkedinUrl: convexUser.linkedinUrl,
          portfolioUrl: convexUser.portfolioUrl,
        }}
        profileImage={user.imageUrl}
        onSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </div>
  );
}
