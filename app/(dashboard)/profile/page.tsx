"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { ProfileForm, type ProfileFormValues } from "@/components/profile/profile-form";
import { toast } from "sonner";

/**
 * Profile Page
 * Allows users to view and edit their profile information
 */
export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(false);

  // Get current user from Convex auth
  const currentUser = useQuery(api.users.getCurrentUser);

  // Get user profile
  const userProfile = useQuery(
    api.users.getUserProfile,
    currentUser ? { userId: currentUser._id } : "skip"
  );

  const updateProfile = useMutation(api.users.updateUserProfile);

  const handleSubmit = async (values: ProfileFormValues) => {
    setIsLoading(true);
    try {
      await updateProfile({
        fullName: values.fullName,
        bio: values.bio,
        location: values.location,
        phone: values.phone,
        linkedIn: values.linkedinUrl,
        portfolio: values.portfolioUrl,
      });
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  if (!currentUser) {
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
          fullName: userProfile?.fullName || currentUser.name || "",
          email: currentUser.email || "",
          bio: userProfile?.bio,
          location: userProfile?.location,
          phone: userProfile?.phone,
          linkedinUrl: userProfile?.linkedIn,
          portfolioUrl: userProfile?.portfolio,
        }}
        profileImage={currentUser.image}
        onSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </div>
  );
}
