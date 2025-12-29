"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Get current user and ensure profile exists
  const currentUser = useQuery(api.users.getCurrentUser);
  const userProfile = useQuery(
    api.users.getUserProfile,
    currentUser ? { userId: currentUser._id } : "skip"
  );
  const createProfile = useMutation(api.users.getOrCreateUserProfile);

  // Auto-create user profile if it doesn't exist
  useEffect(() => {
    if (currentUser && userProfile === null) {
      createProfile({
        email: currentUser.email || "",
        fullName: currentUser.name,
      }).catch((err) => console.error("Failed to create profile:", err));
    }
  }, [currentUser, userProfile, createProfile]);

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile Navigation */}
      <MobileNav isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      {/* Main Content */}
      <div
        className={cn(
          "flex flex-col transition-all duration-300",
          sidebarCollapsed ? "md:ml-16" : "md:ml-64"
        )}
      >
        <Header
          showMenuButton={true}
          onMenuClick={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
