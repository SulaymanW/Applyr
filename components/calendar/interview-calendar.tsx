"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Video, Phone, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { formatDate } from "@/lib/utils";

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

interface InterviewCalendarProps {
  interviews: Interview[];
  onSelectDate?: (date: Date) => void;
  onInterviewClick?: (interview: Interview) => void;
}

const getDaysInMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

const getFirstDayOfMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
};

const typeConfig = {
  phone: { icon: Phone, label: "Phone", color: "bg-blue-500/10 text-blue-600" },
  video: { icon: Video, label: "Video", color: "bg-purple-500/10 text-purple-600" },
  "in-person": { icon: MapPin, label: "In-Person", color: "bg-green-500/10 text-green-600" },
};

export function InterviewCalendar({
  interviews,
  onSelectDate,
  onInterviewClick,
}: InterviewCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"month" | "list">("month");

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  // Get interviews for current month
  const monthInterviews = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0");

    return interviews.filter((interview) => {
      const interviewDate = interview.date.substring(0, 7); // YYYY-MM
      const currentMonth = `${year}-${month}`;
      return interviewDate === currentMonth;
    });
  }, [interviews, currentDate]);

  // Group interviews by date
  const interviewsByDate = useMemo(() => {
    const map = new Map<string, Interview[]>();
    monthInterviews.forEach((interview) => {
      if (!map.has(interview.date)) {
        map.set(interview.date, []);
      }
      map.get(interview.date)!.push(interview);
    });
    return map;
  }, [monthInterviews]);

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
    );
  };

  const monthName = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  if (view === "list") {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Upcoming Interviews</CardTitle>
            <Select value={view} onValueChange={(v) => setView(v as "month" | "list")}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">Calendar</SelectItem>
                <SelectItem value="list">List</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {monthInterviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">No interviews scheduled</p>
            ) : (
              monthInterviews
                .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
                .map((interview) => {
                  const config = typeConfig[interview.type];
                  const Icon = config.icon;
                  return (
                    <motion.div
                      key={interview.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-4 border rounded-lg cursor-pointer hover:bg-muted transition-colors"
                      onClick={() => onInterviewClick?.(interview)}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="font-medium">{interview.applicationName}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <Icon className="h-4 w-4" />
                            <span>{config.label}</span>
                            <span>•</span>
                            <span>{formatDate(new Date(interview.date))}</span>
                            <span>•</span>
                            <span>{interview.time}</span>
                          </div>
                          {interview.location && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {interview.location}
                            </p>
                          )}
                        </div>
                        <Badge variant="outline" className={config.color}>
                          {config.label}
                        </Badge>
                      </div>
                    </motion.div>
                  );
                })
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrevMonth}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold w-40 text-center">{monthName}</h2>
            <Button
              variant="outline"
              size="icon"
              onClick={handleNextMonth}
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <Select value={view} onValueChange={(v) => setView(v as "month" | "list")}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Calendar</SelectItem>
              <SelectItem value="list">List</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="text-center text-sm font-semibold text-muted-foreground"
            >
              {day}
            </div>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-7 gap-1">
          {/* Empty days */}
          {emptyDays.map((_, i) => (
            <div key={`empty-${i}`} className="h-24 bg-muted/30 rounded-lg" />
          ))}

          {/* Days with calendar */}
          {days.map((day) => {
            const dateStr = `${currentDate.getFullYear()}-${String(
              currentDate.getMonth() + 1
            ).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const dayInterviews = interviewsByDate.get(dateStr) || [];

            return (
              <motion.div
                key={day}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`h-24 p-2 rounded-lg border cursor-pointer transition-colors ${
                  dayInterviews.length > 0
                    ? "bg-primary/5 border-primary/20"
                    : "bg-muted/30 hover:bg-muted/50"
                }`}
                onClick={() =>
                  onSelectDate?.(new Date(`${dateStr}T00:00:00`))
                }
              >
                <p className="text-sm font-semibold mb-1">{day}</p>
                <div className="space-y-1">
                  {dayInterviews.slice(0, 2).map((interview) => {
                    const config = typeConfig[interview.type];
                    return (
                      <div
                        key={interview.id}
                        className={`text-xs px-2 py-1 rounded truncate ${config.color}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onInterviewClick?.(interview);
                        }}
                      >
                        {interview.time}
                      </div>
                    );
                  })}
                  {dayInterviews.length > 2 && (
                    <p className="text-xs text-muted-foreground px-2">
                      +{dayInterviews.length - 2} more
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
