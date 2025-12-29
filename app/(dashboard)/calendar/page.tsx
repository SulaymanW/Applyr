"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { InterviewCalendar } from "@/components/calendar/interview-calendar";
import { InterviewForm } from "@/components/calendar/interview-form";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Plus } from "lucide-react";
import { toast } from "sonner";
import type { InterviewFormValues } from "@/components/calendar/interview-form";

interface Interview {
  id: string;
  applicationId: string;
  applicationName: string;
  type: "phone" | "video" | "in-person";
  date: string;
  time: string;
  location?: string;
  interviewers?: string;
  notes?: string;
}

/**
 * Calendar Page
 * Manage interview schedules and calendar
 */
export default function CalendarPage() {
  const [interviews, setInterviews] = useState<Interview[]>([
    {
      id: "1",
      applicationId: "app-1",
      applicationName: "Software Engineer at Google",
      type: "phone",
      date: new Date().toISOString().split("T")[0],
      time: "14:00",
      interviewers: "John Smith",
      notes: "Initial phone screening",
    },
    {
      id: "2",
      applicationId: "app-2",
      applicationName: "Product Manager at Microsoft",
      type: "video",
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      time: "10:30",
      location: "https://teams.microsoft.com/l/meetup-join/19...",
      interviewers: "Sarah Johnson, Mike Chen",
      notes: "Behavioral and technical questions",
    },
  ]);

  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(
    null
  );
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddInterview = async (values: InterviewFormValues) => {
    setIsSubmitting(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newInterview: Interview = {
        id: Math.random().toString(36).substr(2, 9),
        applicationId: selectedInterview?.applicationId || "new",
        applicationName: selectedInterview?.applicationName || "New Application",
        type: values.type,
        date: values.date,
        time: values.time,
        location: values.location,
        interviewers: values.interviewers,
        notes: values.notes,
      };

      setInterviews([...interviews, newInterview]);
      toast.success("Interview scheduled successfully");
      setShowForm(false);
      setSelectedInterview(null);
    } catch (error) {
      console.error("Error scheduling interview:", error);
      toast.error("Failed to schedule interview");
    } finally {
      setIsSubmitting(false);
    }
  };

  const upcomingCount = interviews.filter(
    (i) => new Date(`${i.date}T${i.time}`) > new Date()
  ).length;

  const totalCount = interviews.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calendar"
        description="Manage your interview schedule"
        action={{
          label: "Schedule Interview",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => setShowForm(!showForm),
        }}
      />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Total Interviews</p>
          <p className="text-3xl font-bold">{totalCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Upcoming</p>
          <p className="text-3xl font-bold">{upcomingCount}</p>
        </Card>
      </div>

      {/* Add Interview Form */}
      {showForm && (
        <InterviewForm
          onSubmit={handleAddInterview}
          isLoading={isSubmitting}
          onCancel={() => setShowForm(false)}
          applicationName={selectedInterview?.applicationName}
        />
      )}

      {/* Calendar and List Views */}
      <Tabs defaultValue="calendar" className="w-full">
        <TabsList>
          <TabsTrigger value="calendar" className="gap-2">
            <Calendar className="h-4 w-4" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="list">List View</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="mt-6">
          <InterviewCalendar
            interviews={interviews}
            onSelectDate={(date) => {
              setShowForm(true);
            }}
            onInterviewClick={(interview) => {
              setSelectedInterview(interview);
            }}
          />
        </TabsContent>

        <TabsContent value="list" className="mt-6">
          <InterviewCalendar
            interviews={interviews}
            onInterviewClick={(interview) => {
              setSelectedInterview(interview);
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Selected Interview Details */}
      {selectedInterview && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Interview Details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Application</p>
              <p className="font-medium">{selectedInterview.applicationName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Type</p>
              <p className="font-medium capitalize">{selectedInterview.type}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date & Time</p>
              <p className="font-medium">
                {selectedInterview.date} at {selectedInterview.time}
              </p>
            </div>
            {selectedInterview.interviewers && (
              <div>
                <p className="text-sm text-muted-foreground">Interviewers</p>
                <p className="font-medium">{selectedInterview.interviewers}</p>
              </div>
            )}
            {selectedInterview.location && (
              <div className="sm:col-span-2">
                <p className="text-sm text-muted-foreground">Location / Link</p>
                <p className="font-medium break-all">{selectedInterview.location}</p>
              </div>
            )}
            {selectedInterview.notes && (
              <div className="sm:col-span-2">
                <p className="text-sm text-muted-foreground">Notes</p>
                <p className="text-sm">{selectedInterview.notes}</p>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
