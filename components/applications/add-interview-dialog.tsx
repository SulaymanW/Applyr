"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface AddInterviewDialogProps {
  applicationId: Id<"applications">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const INTERVIEW_TYPES = [
  "Phone Screen",
  "Technical Interview",
  "Behavioral Interview",
  "System Design",
  "Coding Challenge",
  "Hiring Manager",
  "Team Interview",
  "Final Round",
  "Other",
];

export function AddInterviewDialog({
  applicationId,
  open,
  onOpenChange,
}: AddInterviewDialogProps) {
  const [type, setType] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [notes, setNotes] = useState("");
  const [interviewers, setInterviewers] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addInterview = useMutation(api.applications.addInterview);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!type) {
      toast.error("Interview type is required");
      return;
    }

    setIsSubmitting(true);
    try {
      // Combine date and time into timestamp if provided
      let scheduledAt: number | undefined;
      if (scheduledDate) {
        const dateTime = scheduledTime
          ? `${scheduledDate}T${scheduledTime}`
          : `${scheduledDate}T09:00`;
        scheduledAt = new Date(dateTime).getTime();
      }

      // Parse interviewers (comma-separated)
      const interviewersList = interviewers
        .split(",")
        .map((i) => i.trim())
        .filter(Boolean);

      await addInterview({
        applicationId,
        interview: {
          type,
          scheduledAt,
          notes: notes.trim() || undefined,
          interviewers: interviewersList.length > 0 ? interviewersList : undefined,
        },
      });

      toast.success("Interview added successfully");

      // Reset form
      setType("");
      setScheduledDate("");
      setScheduledTime("");
      setNotes("");
      setInterviewers("");
      onOpenChange(false);
    } catch (error) {
      console.error("Error adding interview:", error);
      toast.error("Failed to add interview");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Interview</DialogTitle>
            <DialogDescription>
              Schedule an interview for this application
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="type">
                Interview Type <span className="text-red-500">*</span>
              </Label>
              <Select value={type} onValueChange={setType} required>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select interview type" />
                </SelectTrigger>
                <SelectContent>
                  {INTERVIEW_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="interviewers">Interviewers</Label>
              <Input
                id="interviewers"
                placeholder="John Doe, Jane Smith (comma-separated)"
                value={interviewers}
                onChange={(e) => setInterviewers(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Enter interviewer names separated by commas
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Preparation notes, topics to review, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add Interview
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
