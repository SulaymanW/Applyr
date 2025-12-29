"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";

interface SettingsFormProps {
  onLogout: () => void;
}

export function SettingsForm({ onLogout }: SettingsFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Get current user and profile
  const currentUser = useQuery(api.users.getCurrentUser);
  const userProfile = useQuery(
    api.users.getUserProfile,
    currentUser ? { userId: currentUser._id } : "skip"
  );
  const updatePreferences = useMutation(api.users.updateUserPreferences);

  // Notification Settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [appNotifications, setAppNotifications] = useState(true);
  const [applicationUpdates, setApplicationUpdates] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  // Privacy Settings
  const [profilePublic, setProfilePublic] = useState(false);
  const [analyticsOptIn, setAnalyticsOptIn] = useState(true);

  // Preferences
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system");
  const [timezone, setTimezone] = useState("UTC");

  // Load preferences from Convex when profile loads
  useEffect(() => {
    if (userProfile?.preferences) {
      setTheme(userProfile.preferences.theme);
      setEmailNotifications(userProfile.preferences.emailNotifications);
      setAppNotifications(userProfile.preferences.pushNotifications);
    }
  }, [userProfile]);

  const handleSaveNotifications = async () => {
    setIsLoading(true);
    try {
      await updatePreferences({
        theme: theme,
        emailNotifications,
        pushNotifications: appNotifications,
      });
      toast.success("Notification settings saved");
    } catch (error) {
      console.error("Error saving notifications:", error);
      toast.error("Failed to save settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setIsLoading(true);
    try {
      await updatePreferences({
        theme: theme,
        emailNotifications,
        pushNotifications: appNotifications,
      });
      toast.success("Preferences saved");
    } catch (error) {
      console.error("Error saving preferences:", error);
      toast.error("Failed to save preferences");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await onLogout();
    } catch (error) {
      toast.error("Failed to logout");
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            Manage how and when you receive notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email-notifications">
                  Email Notifications
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Receive updates via email
                </p>
              </div>
              <Switch
                id="email-notifications"
                checked={emailNotifications}
                onCheckedChange={setEmailNotifications}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="app-notifications">
                  In-App Notifications
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Receive notifications in the app
                </p>
              </div>
              <Switch
                id="app-notifications"
                checked={appNotifications}
                onCheckedChange={setAppNotifications}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="application-updates">
                  Application Updates
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Get notified about application status changes
                </p>
              </div>
              <Switch
                id="application-updates"
                checked={applicationUpdates}
                onCheckedChange={setApplicationUpdates}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="weekly-digest">Weekly Digest</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Receive a weekly summary of your progress
                </p>
              </div>
              <Switch
                id="weekly-digest"
                checked={weeklyDigest}
                onCheckedChange={setWeeklyDigest}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              onClick={handleSaveNotifications}
              disabled={isLoading}
            >
              {isLoading && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
          <CardDescription>Customize your application experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="theme">Theme</Label>
              <Select value={theme} onValueChange={setTheme}>
                <SelectTrigger id="theme">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger id="timezone">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UTC">UTC</SelectItem>
                  <SelectItem value="EST">Eastern (EST)</SelectItem>
                  <SelectItem value="CST">Central (CST)</SelectItem>
                  <SelectItem value="MST">Mountain (MST)</SelectItem>
                  <SelectItem value="PST">Pacific (PST)</SelectItem>
                  <SelectItem value="GMT">GMT</SelectItem>
                  <SelectItem value="IST">India (IST)</SelectItem>
                  <SelectItem value="JST">Japan (JST)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              onClick={handleSavePreferences}
              disabled={isLoading}
            >
              {isLoading && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Privacy & Data</CardTitle>
          <CardDescription>Control how your data is used</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="profile-public">Public Profile</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Allow others to view your profile
                </p>
              </div>
              <Switch
                id="profile-public"
                checked={profilePublic}
                onCheckedChange={setProfilePublic}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="analytics-optin">Analytics</Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Help us improve by sharing usage data
                </p>
              </div>
              <Switch
                id="analytics-optin"
                checked={analyticsOptIn}
                onCheckedChange={setAnalyticsOptIn}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline">
              Download Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>Irreversible actions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            variant="outline"
            className="w-full border-destructive text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Logging out...
              </>
            ) : (
              <>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground">
            You can sign back in at any time with your email and password.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
