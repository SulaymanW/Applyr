"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect } from "react";
import Link from "next/link";
import { Plus, Briefcase, Clock, CheckCircle2, XCircle } from "lucide-react";

/**
 * Dashboard Page
 * Shows application statistics and quick actions
 */
export default function DashboardPage() {
    const { user } = useUser();
    const upsertUser = useMutation(api.users.upsertUser);

    // Sync user with Convex database
    useEffect(() => {
        if (user) {
            upsertUser({
                clerkId: user.id,
                email: user.primaryEmailAddress?.emailAddress || "",
                fullName: user.fullName || undefined,
                profileImage: user.imageUrl || undefined,
            });
        }
    }, [user, upsertUser]);

    // Get user from Convex
    const convexUser = useQuery(
        api.users.getUserByClerkId,
        user ? { clerkId: user.id } : "skip"
    );

    // Get application stats
    const stats = useQuery(
        api.applications.getApplicationStats,
        convexUser ? { userId: convexUser._id } : "skip"
    );

    // Get applications list
    const applications = useQuery(
        api.applications.getApplications,
        convexUser ? { userId: convexUser._id } : "skip"
    );

    if (!user || !convexUser) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-pulse text-muted-foreground">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                Job Magnet
                            </h1>
                            <p className="text-muted-foreground mt-1">
                                Welcome back, {user.firstName || "there"}!
                            </p>
                        </div>
                        <Link
                            href="/dashboard/applications/new"
                            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                        >
                            <Plus className="h-5 w-5" />
                            <span>Add Application</span>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard
                        icon={<Briefcase className="h-6 w-6 text-blue-600" />}
                        label="Total Applications"
                        value={stats?.total || 0}
                        bgColor="bg-blue-50 dark:bg-blue-900/20"
                    />
                    <StatCard
                        icon={<Clock className="h-6 w-6 text-orange-600" />}
                        label="In Progress"
                        value={(stats?.applied || 0) + (stats?.interview || 0)}
                        bgColor="bg-orange-50 dark:bg-orange-900/20"
                    />
                    <StatCard
                        icon={<CheckCircle2 className="h-6 w-6 text-green-600" />}
                        label="Offers Received"
                        value={stats?.offer || 0}
                        bgColor="bg-green-50 dark:bg-green-900/20"
                    />
                    <StatCard
                        icon={<XCircle className="h-6 w-6 text-red-600" />}
                        label="Rejected"
                        value={stats?.rejected || 0}
                        bgColor="bg-red-50 dark:bg-red-900/20"
                    />
                </div>

                {/* Conversion Rates */}
                {stats && stats.total > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-semibold mb-2">Interview Rate</h3>
                            <p className="text-3xl font-bold text-purple-600">
                                {stats.interviewRate}%
                            </p>
                            <p className="text-sm text-muted-foreground mt-1">
                                of applications lead to interviews
                            </p>
                        </div>
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                            <h3 className="text-lg font-semibold mb-2">Offer Rate</h3>
                            <p className="text-3xl font-bold text-green-600">
                                {stats.offerRate}%
                            </p>
                            <p className="text-sm text-muted-foreground mt-1">
                                of interviews result in offers
                            </p>
                        </div>
                    </div>
                )}

                {/* Recent Applications */}
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="text-xl font-semibold">Recent Applications</h2>
                    </div>

                    {!applications || applications.length === 0 ? (
                        <div className="p-12 text-center">
                            <Briefcase className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
                            <p className="text-muted-foreground mb-6">
                                Start tracking your job applications to stay organized
                            </p>
                            <Link
                                href="/dashboard/applications/new"
                                className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all"
                            >
                                <Plus className="h-5 w-5" />
                                <span>Add Your First Application</span>
                            </Link>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-200 dark:divide-gray-700">
                            {applications.slice(0, 5).map((app) => (
                                <div
                                    key={app._id}
                                    className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-semibold text-lg">{app.jobTitle}</h3>
                                            <p className="text-muted-foreground">{app.companyName}</p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(app.status)}`}>
                                            {app.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

/**
 * Stat Card Component
 */
function StatCard({
    icon,
    label,
    value,
    bgColor,
}: {
    icon: React.ReactNode;
    label: string;
    value: number;
    bgColor: string;
}) {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div className={`inline-flex p-3 rounded-lg ${bgColor} mb-4`}>
                {icon}
            </div>
            <p className="text-sm text-muted-foreground mb-1">{label}</p>
            <p className="text-3xl font-bold">{value}</p>
        </div>
    );
}

/**
 * Get status color classes
 */
function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        applied: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
        interview: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
        offer: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
        accepted: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
        rejected: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
        withdrawn: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
    };
    return colors[status] || colors.applied;
}
