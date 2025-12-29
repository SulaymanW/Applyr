"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

interface ConversionFunnelProps {
  stats: {
    applied: number;
    interview: number;
    offer: number;
    accepted: number;
  };
}

export function ConversionFunnel({ stats }: ConversionFunnelProps) {
  const stages = [
    { label: "Applied", value: stats.applied, color: "bg-blue-500" },
    { label: "Interview", value: stats.interview, color: "bg-purple-500" },
    { label: "Offer", value: stats.offer, color: "bg-green-500" },
    { label: "Accepted", value: stats.accepted, color: "bg-emerald-500" },
  ];

  const maxValue = Math.max(...stages.map((s) => s.value));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Conversion Funnel</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {stages.map((stage, index) => {
          const percentage =
            maxValue > 0 ? Math.round((stage.value / maxValue) * 100) : 0;
          const conversionRate =
            index > 0
              ? Math.round((stage.value / stages[index - 1].value) * 100)
              : 100;

          return (
            <motion.div
              key={stage.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{stage.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{stage.value}</span>
                    {index > 0 && (
                      <span className="text-xs text-muted-foreground">
                        ({conversionRate}%)
                      </span>
                    )}
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full overflow-hidden h-6">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.6, delay: index * 0.1 + 0.2 }}
                    className={`h-full ${stage.color} rounded-full flex items-center justify-end pr-2`}
                  >
                    {percentage > 20 && (
                      <span className="text-xs font-semibold text-white">
                        {percentage}%
                      </span>
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}
