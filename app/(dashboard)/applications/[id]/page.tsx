"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge, type ApplicationStatus } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { AddContactDialog } from "@/components/applications/add-contact-dialog";
import { AddInterviewDialog } from "@/components/applications/add-interview-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime, formatCurrency } from "@/lib/utils";
import {
  MoreHorizontal,
  ExternalLink,
  Pencil,
  Trash2,
  MapPin,
  Building2,
  DollarSign,
  Briefcase,
  Calendar,
  Star,
  ChevronLeft,
  ArrowUpRight,
  Plus,
  UserPlus,
  CalendarPlus,
  Mail,
  User,
  Clock,
  Users,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useState } from "react";

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [addInterviewOpen, setAddInterviewOpen] = useState(false);

  const applicationId = params.id as Id<"applications">;
  const application = useQuery(api.applications.getApplication, { id: applicationId });
  const deleteApplication = useMutation(api.applications.deleteApplication);

  if (application === undefined) {
    return <LoadingPage />;
  }

  if (!application) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Application Not Found"
          description="The application you're looking for doesn't exist."
        />
        <EmptyState
          title="Application not found"
          description="It may have been deleted or you don't have access to it."
          action={
            <Button onClick={() => router.push("/applications")}>
              Back to Applications
            </Button>
          }
        />
      </div>
    );
  }

  const handleEdit = () => {
    router.push(`/applications/${applicationId}/edit`);
  };

  const handleDelete = async () => {
    try {
      await deleteApplication({ id: applicationId });
      toast.success("Application deleted successfully!");
      router.push("/applications");
    } catch (error) {
      console.error("Error deleting application:", error);
      toast.error("Failed to delete application. Please try again.");
    }
  };

  const handleOpenUrl = () => {
    if (application.jobUrl) {
      window.open(application.jobUrl, "_blank");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push("/applications")}
            className="h-10 w-10"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div>
            <PageHeader
              title={application.jobTitle}
              description={application.companyName}
            />
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            {application.jobUrl && (
              <DropdownMenuItem onClick={handleOpenUrl}>
                <ExternalLink className="mr-2 h-4 w-4" />
                Open Job Posting
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setDeleteDialogOpen(true)}
              className="text-red-600"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Main Details Card */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted text-2xl font-semibold">
                {application.companyName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{application.jobTitle}</h2>
                <p className="text-base text-muted-foreground">
                  {application.companyName}
                </p>
              </div>
            </div>
            <StatusBadge status={application.status as ApplicationStatus} size="lg" />
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="pt-6">
          <div className="grid gap-8">
            {/* Key Information Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {/* Status */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Status</p>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm capitalize">{application.status}</span>
                </div>
              </div>

              {/* Applied Date */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Applied</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {formatRelativeTime(application.appliedAt)}
                  </span>
                </div>
              </div>

              {/* Location */}
              {application.location && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Location</p>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{application.location}</span>
                  </div>
                </div>
              )}

              {/* Work Arrangement */}
              {application.workArrangement && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Work Arrangement
                  </p>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm capitalize">
                      {application.workArrangement}
                    </span>
                  </div>
                </div>
              )}

              {/* Position Level */}
              {application.positionLevel && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Position Level
                  </p>
                  <div className="flex items-center gap-2">
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm capitalize">{application.positionLevel}</span>
                  </div>
                </div>
              )}

              {/* Salary */}
              {application.salary?.offered && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Salary</p>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {formatCurrency(application.salary.offered, application.salary.currency || "USD")}
                    </span>
                  </div>
                </div>
              )}

              {/* Priority */}
              {application.priority && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Priority</p>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm">{application.priority}/10</span>
                  </div>
                </div>
              )}
            </div>

            <Separator />

            {/* Detailed Information */}
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Application Method */}
              {application.applicationMethod && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Application Method
                  </p>
                  <p className="text-sm capitalize">{application.applicationMethod}</p>
                </div>
              )}

              {/* Department */}
              {application.department && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Department</p>
                  <p className="text-sm capitalize">{application.department}</p>
                </div>
              )}
            </div>

            {/* Notes */}
            {application.notes && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Notes</p>
                  <p className="whitespace-pre-wrap text-sm">{application.notes}</p>
                </div>
              </>
            )}

            {/* Job URL */}
            {application.jobUrl && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Job URL</p>
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-primary hover:underline w-fit"
                  >
                    {application.jobUrl}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Contacts Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Contacts</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAddContactOpen(true)}
              className="gap-2"
            >
              <UserPlus className="h-4 w-4" />
              Add Contact
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!application.contacts || application.contacts.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No contacts added yet</p>
              <p className="text-xs mt-1">
                Add recruiters, hiring managers, or other contacts
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {application.contacts.map((contact, index) => (
                <div
                  key={index}
                  className="rounded-lg border p-4 space-y-2 bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">{contact.name}</p>
                        {contact.role && (
                          <p className="text-sm text-muted-foreground">{contact.role}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  {contact.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-3 w-3 text-muted-foreground" />
                      <a
                        href={`mailto:${contact.email}`}
                        className="text-primary hover:underline"
                      >
                        {contact.email}
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interviews Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Interviews</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAddInterviewOpen(true)}
              className="gap-2"
            >
              <CalendarPlus className="h-4 w-4" />
              Add Interview
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!application.interviews || application.interviews.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No interviews scheduled yet</p>
              <p className="text-xs mt-1">
                Track phone screens, technical interviews, and more
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {application.interviews.map((interview, index) => (
                <div
                  key={index}
                  className="rounded-lg border p-4 space-y-3 bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{interview.type}</Badge>
                        {interview.completedAt && (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Completed
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {interview.scheduledAt && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span>
                        {new Date(interview.scheduledAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                  )}

                  {interview.interviewers && interview.interviewers.length > 0 && (
                    <div className="flex items-start gap-2 text-sm">
                      <Users className="h-3 w-3 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">
                        {interview.interviewers.join(", ")}
                      </span>
                    </div>
                  )}

                  {interview.notes && (
                    <div className="text-sm text-muted-foreground border-t pt-3">
                      <p className="whitespace-pre-wrap">{interview.notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button onClick={handleEdit} className="gap-2">
          <Pencil className="h-4 w-4" />
          Edit Application
        </Button>
        <Button variant="outline" onClick={() => router.push("/applications")}>
          Back to List
        </Button>
      </div>

      {/* Dialogs */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Application"
        description="Are you sure you want to delete this application? This action cannot be undone."
        confirmText="Delete"
        confirmVariant="destructive"
        onConfirm={handleDelete}
      />

      <AddContactDialog
        applicationId={applicationId}
        open={addContactOpen}
        onOpenChange={setAddContactOpen}
      />

      <AddInterviewDialog
        applicationId={applicationId}
        open={addInterviewOpen}
        onOpenChange={setAddInterviewOpen}
      />
    </div>
  );
}
