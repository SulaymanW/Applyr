"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Briefcase,
  CheckCircle,
  MessageCircle,
  Award,
  TrendingUp,
  Target,
} from "lucide-react";

interface StatsCardsProps {
  stats: {
    total: number;
    applied: number;
    interview: number;
    offer: number;
    accepted: number;
    rejected: number;
    interviewRate: number;
    offerRate: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  const statCards = [
    {
      icon: Briefcase,
      label: "Total Applications",
      value: stats.total,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      trend: null,
    },
    {
      icon: CheckCircle,
      label: "Interviews Scheduled",
      value: stats.interview,
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
      trend: `${stats.interviewRate}%`,
    },
    {
      icon: Award,
      label: "Offers Received",
      value: stats.offer,
      color: "bg-green-500/10 text-green-600 dark:text-green-400",
      trend: `${stats.offerRate}%`,
    },
    {
      icon: TrendingUp,
      label: "Accepted",
      value: stats.accepted,
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      trend: null,
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
    >
      {statCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <motion.div key={stat.label} variants={itemVariants}>
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                {stat.trend && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.trend} conversion rate
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
