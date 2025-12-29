"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { Check, X, ExternalLink, Briefcase, MapPin, Zap } from "lucide-react";
import type { Doc } from "@/convex/_generated/dataModel";

interface JobCardProps {
  job: Doc<"jobListings">;
  onStatusChange?: () => void;
}

/**
 * Job Card Component
 * Displays a scraped job listing with match score and action buttons
 */
export function JobCard({ job, onStatusChange }: JobCardProps) {
  const updateStatus = useMutation(api.jobListings.updateJobStatus);

  const handleApprove = async () => {
    try {
      await updateStatus({
        jobListingId: job._id,
        status: "approved",
      });
      toast.success("Job approved!");
      onStatusChange?.();
    } catch (error) {
      console.error("Error approving job:", error);
      toast.error("Failed to approve job");
    }
  };

  const handleReject = async () => {
    try {
      await updateStatus({
        jobListingId: job._id,
        status: "rejected",
      });
      toast.success("Job rejected");
      onStatusChange?.();
    } catch (error) {
      console.error("Error rejecting job:", error);
      toast.error("Failed to reject job");
    }
  };

  const getScoreColor = (score?: number): string => {
    if (score === undefined) return "bg-gray-100 text-gray-800";
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    if (score >= 40) return "bg-orange-100 text-orange-800";
    return "bg-red-100 text-red-800";
  };

  const getScoreBgColor = (score?: number): string => {
    if (score === undefined) return "bg-gray-500";
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    if (score >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      {/* Header with Score Badge */}
      <div className="p-4 pb-3 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg leading-tight line-clamp-2">
              {job.jobTitle}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-1">
              {job.companyName}
            </p>
          </div>

          {/* Match Score Badge */}
          {job.matchScore !== undefined && (
            <div className="flex-shrink-0">
              <div className={`inline-flex items-center justify-center rounded-full w-14 h-14 ${getScoreBgColor(job.matchScore)}`}>
                <div className="text-center">
                  <div className="text-sm font-bold text-white">
                    {job.matchScore}%
                  </div>
                  <div className="text-xs text-white/80">Match</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Job Details */}
      <div className="px-4 py-3 space-y-2 border-t">
        {job.location && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span className="line-clamp-1">{job.location}</span>
          </div>
        )}

        {job.workArrangement && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Briefcase className="h-4 w-4 flex-shrink-0" />
            <span className="capitalize">{job.workArrangement}</span>
          </div>
        )}

        {job.salaryRange && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Zap className="h-4 w-4 flex-shrink-0" />
            <span>{job.salaryRange}</span>
          </div>
        )}
      </div>

      {/* Description Preview */}
      {job.description && (
        <div className="px-4 py-3 border-t">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {job.description}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="px-4 py-3 bg-gray-50 border-t flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => window.open(job.jobUrl, "_blank")}
        >
          <ExternalLink className="h-4 w-4 mr-1" />
          View
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleReject}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <X className="h-4 w-4" />
        </Button>

        <Button
          size="sm"
          onClick={handleApprove}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          <Check className="h-4 w-4 mr-1" />
          Approve
        </Button>
      </div>

      {/* Status Badge */}
      {job.status !== "pending" && (
        <div className="px-4 py-2 bg-blue-50 border-t">
          <Badge variant="secondary" className="capitalize w-full justify-center">
            Status: {job.status}
          </Badge>
        </div>
      )}
    </Card>
  );
}
