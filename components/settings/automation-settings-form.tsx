"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, X } from "lucide-react";
import type { Doc } from "@/convex/_generated/dataModel";

// Validation schema
const automationSettingsSchema = z.object({
  enabled: z.boolean(),
  keywords: z.string().transform((val) =>
    val
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k.length > 0)
  ),
  locations: z.string().transform((val) =>
    val
      .split(",")
      .map((l) => l.trim())
      .filter((l) => l.length > 0)
  ),
  workArrangements: z.array(z.string()).min(1, "Select at least one work arrangement"),
  salaryMin: z.coerce.number().min(0).optional(),
  platforms: z.array(z.string()).min(1, "Select at least one platform"),
  maxApplicationsPerDay: z.number().min(1).max(100),
  notifyOnNewJobs: z.boolean(),
});

type AutomationSettingsFormValues = z.infer<typeof automationSettingsSchema>;

interface AutomationSettingsFormProps {
  userId: string;
  initialSettings?: Doc<"automationSettings">;
}

export function AutomationSettingsForm({
  userId,
  initialSettings,
}: AutomationSettingsFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const upsertSettings = useMutation(api.automationSettings.upsertSettings);

  const form = useForm<AutomationSettingsFormValues>({
    resolver: zodResolver(automationSettingsSchema),
    defaultValues: initialSettings
      ? {
          enabled: initialSettings.enabled,
          keywords: initialSettings.searchFilters.keywords.join(", "),
          locations: initialSettings.searchFilters.locations.join(", "),
          workArrangements: initialSettings.searchFilters.workArrangements,
          salaryMin: initialSettings.searchFilters.salaryMin,
          platforms: initialSettings.platforms,
          maxApplicationsPerDay: initialSettings.maxApplicationsPerDay,
          notifyOnNewJobs: initialSettings.notifyOnNewJobs,
        }
      : {
          enabled: false,
          keywords: "",
          locations: "",
          workArrangements: ["remote"],
          salaryMin: undefined,
          platforms: ["linkedin"],
          maxApplicationsPerDay: 10,
          notifyOnNewJobs: true,
        },
  });

  const onSubmit = async (values: AutomationSettingsFormValues) => {
    setIsSaving(true);
    try {
      await upsertSettings({
        userId: userId as any,
        enabled: values.enabled,
        searchFilters: {
          keywords: values.keywords,
          locations: values.locations,
          workArrangements: values.workArrangements,
          salaryMin: values.salaryMin,
        },
        platforms: values.platforms,
        maxApplicationsPerDay: values.maxApplicationsPerDay,
        notifyOnNewJobs: values.notifyOnNewJobs,
      });
      toast.success("Automation settings saved successfully");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("Failed to save automation settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Master Toggle */}
        <Card>
          <CardHeader>
            <CardTitle>Enable Automation</CardTitle>
            <CardDescription>
              Master toggle for all automation features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="enabled"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Automation Enabled</FormLabel>
                    <FormDescription>
                      Turn automation features on or off
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Search Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Search Filters</CardTitle>
            <CardDescription>
              Define what jobs to scrape and analyze
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Keywords */}
            <FormField
              control={form.control}
              name="keywords"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Keywords</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., React, TypeScript, Full Stack"
                      description="Comma-separated job title keywords"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Comma-separated keywords to search for in job titles
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Locations */}
            <FormField
              control={form.control}
              name="locations"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Locations</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., San Francisco, Remote, New York"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Comma-separated preferred job locations
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Work Arrangements */}
            <FormField
              control={form.control}
              name="workArrangements"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Work Arrangements</FormLabel>
                  <div className="space-y-3">
                    {["remote", "hybrid", "onsite"].map((arrangement) => (
                      <FormItem key={arrangement} className="flex items-center space-x-2">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(arrangement)}
                            onCheckedChange={(checked) => {
                              const newValue = checked
                                ? [...(field.value || []), arrangement]
                                : field.value?.filter((v) => v !== arrangement) || [];
                              field.onChange(newValue);
                            }}
                          />
                        </FormControl>
                        <FormLabel className="font-normal capitalize cursor-pointer">
                          {arrangement}
                        </FormLabel>
                      </FormItem>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Minimum Salary */}
            <FormField
              control={form.control}
              name="salaryMin"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Minimum Salary (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="e.g., 100000"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormDescription>
                    Minimum salary in annual amount (leave blank for no limit)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Scraping Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Scraping Preferences</CardTitle>
            <CardDescription>
              Configure where and how to scrape jobs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Platforms */}
            <FormField
              control={form.control}
              name="platforms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Platforms</FormLabel>
                  <div className="space-y-3">
                    {["linkedin"].map((platform) => (
                      <FormItem key={platform} className="flex items-center space-x-2">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(platform)}
                            onCheckedChange={(checked) => {
                              const newValue = checked
                                ? [...(field.value || []), platform]
                                : field.value?.filter((v) => v !== platform) || [];
                              field.onChange(newValue);
                            }}
                          />
                        </FormControl>
                        <FormLabel className="font-normal capitalize cursor-pointer">
                          {platform}
                        </FormLabel>
                      </FormItem>
                    ))}
                  </div>
                  <FormDescription>
                    Currently only LinkedIn is supported
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Max Applications Per Day */}
            <FormField
              control={form.control}
              name="maxApplicationsPerDay"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Max Applications Per Day: {field.value}
                  </FormLabel>
                  <FormControl>
                    <Slider
                      min={1}
                      max={50}
                      step={1}
                      value={[field.value]}
                      onValueChange={(value) => field.onChange(value[0])}
                      className="w-full"
                    />
                  </FormControl>
                  <FormDescription>
                    Rate limit for automated applications (1-50)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              Get notified about automation activities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="notifyOnNewJobs"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Notify on New Jobs</FormLabel>
                    <FormDescription>
                      Get a notification when new jobs are discovered
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Submit Button */}
        <Button type="submit" disabled={isSaving} className="w-full">
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSaving ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </Form>
  );
}
