"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

interface StatusDistributionProps {
  stats: {
    applied: number;
    interview: number;
    offer: number;
    accepted: number;
    rejected: number;
  };
}

const COLORS: Record<string, string> = {
  applied: "#3b82f6",
  interview: "#a855f7",
  offer: "#10b981",
  accepted: "#059669",
  rejected: "#ef4444",
};

export function StatusDistribution({ stats }: StatusDistributionProps) {
  const data = [
    { name: "Applied", value: stats.applied, color: COLORS.applied },
    { name: "Interview", value: stats.interview, color: COLORS.interview },
    { name: "Offer", value: stats.offer, color: COLORS.offer },
    { name: "Accepted", value: stats.accepted, color: COLORS.accepted },
    { name: "Rejected", value: stats.rejected, color: COLORS.rejected },
  ].filter((item) => item.value > 0);

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Status Distribution</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64 text-muted-foreground">
          No applications yet
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Status Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => `${value} applications`}
              contentStyle={{
                backgroundColor: "hsl(var(--background))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value, entry: any) => entry.payload?.name}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
