"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useMemo } from "react";

interface Application {
  _id: string;
  status: string;
  _creationTime: number;
  appliedAt?: number;
}

interface ApplicationsChartProps {
  applications: Application[];
}

export function ApplicationsChart({ applications }: ApplicationsChartProps) {
  const chartData = useMemo(() => {
    // Group applications by week
    const now = Date.now();
    const weeks: Record<
      string,
      { week: string; applied: number; interview: number; offer: number }
    > = {};

    applications.forEach((app) => {
      const timestamp = app.appliedAt || app._creationTime;
      const date = new Date(timestamp);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());

      const weekKey = weekStart.toISOString().split("T")[0];

      if (!weeks[weekKey]) {
        weeks[weekKey] = {
          week: new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
          }).format(weekStart),
          applied: 0,
          interview: 0,
          offer: 0,
        };
      }

      if (app.status === "applied") weeks[weekKey].applied++;
      else if (app.status === "interview") weeks[weekKey].interview++;
      else if (app.status === "offer") weeks[weekKey].offer++;
    });

    // Fill in missing weeks with 0
    const sortedWeeks = Object.keys(weeks).sort();
    const lastWeek =
      sortedWeeks.length > 0
        ? new Date(sortedWeeks[sortedWeeks.length - 1])
        : new Date(now - 7 * 24 * 60 * 60 * 1000);

    const filledWeeks: typeof weeks = {};
    for (
      let d = new Date(lastWeek);
      d <= new Date(now);
      d.setDate(d.getDate() + 7)
    ) {
      const weekKey = d.toISOString().split("T")[0];
      filledWeeks[weekKey] = weeks[weekKey] || {
        week: new Intl.DateTimeFormat("en-US", {
          month: "short",
          day: "numeric",
        }).format(d),
        applied: 0,
        interview: 0,
        offer: 0,
      };
    }

    return Object.values(filledWeeks).slice(-8); // Last 8 weeks
  }, [applications]);

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Applications Over Time</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-80 text-muted-foreground">
          No data yet
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Applications Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="week"
              stroke="hsl(var(--muted-foreground))"
              style={{ fontSize: "12px" }}
            />
            <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: "12px" }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="applied"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ r: 4 }}
              name="Applied"
            />
            <Line
              type="monotone"
              dataKey="interview"
              stroke="#a855f7"
              strokeWidth={2}
              dot={{ r: 4 }}
              name="Interview"
            />
            <Line
              type="monotone"
              dataKey="offer"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ r: 4 }}
              name="Offer"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
