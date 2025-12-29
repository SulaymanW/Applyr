"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Briefcase, BarChart3, Sparkles, Mail, Calendar, CheckCircle, Star, Users } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

/**
 * Landing Page
 * Features hero section, key benefits, and call-to-action
 */
export default function Home() {
  const router = useRouter();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Briefcase className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Job Magnet
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/sign-in"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:shadow-lg transition-all"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center text-center py-20"
        >
          <motion.div variants={itemVariants} className="inline-block mb-4 px-4 py-2 bg-primary/10 rounded-full">
            <span className="text-sm font-medium text-primary">
              ✨ AI-Powered Job Tracking
            </span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-bold max-w-4xl mb-6 leading-tight">
            Never Lose Track of Your{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Dream Job
            </span>
          </motion.h1>

          <motion.p variants={itemVariants} className="text-xl text-muted-foreground max-w-2xl mb-10">
            Intelligent job application tracker with AI-powered insights, resume optimization,
            and interview scheduling. Manage your entire job search in one place.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4">
            <Button
              size="lg"
              onClick={() => router.push("/sign-up")}
              className="gap-2 group"
            >
              <span>Start For Free</span>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => router.push("/sign-in")}
            >
              View Demo
            </Button>
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-8 py-20 max-w-6xl mx-auto"
        >
          <FeatureCard
            icon={<Sparkles className="h-8 w-8 text-purple-600" />}
            title="AI-Powered Insights"
            description="Get resume optimization suggestions, cover letter generation, and job match scoring."
          />
          <FeatureCard
            icon={<Calendar className="h-8 w-8 text-orange-600" />}
            title="Interview Calendar"
            description="Schedule interviews, set reminders, and manage all your interview dates in one place."
          />
          <FeatureCard
            icon={<BarChart3 className="h-8 w-8 text-green-600" />}
            title="Analytics & Reports"
            description="Visualize your job search progress with detailed analytics and conversion tracking."
          />
          <FeatureCard
            icon={<Briefcase className="h-8 w-8 text-indigo-600" />}
            title="Application Tracking"
            description="Organize applications with Kanban boards, timelines, and status tracking."
          />
          <FeatureCard
            icon={<Mail className="h-8 w-8 text-blue-600" />}
            title="Document Management"
            description="Upload and manage resumes, cover letters, and supporting documents in one place."
          />
          <FeatureCard
            icon={<CheckCircle className="h-8 w-8 text-emerald-600" />}
            title="Smart Filtering"
            description="Filter and organize applications by status, company, location, and more."
          />
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="py-20 text-center"
        >
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 max-w-4xl mx-auto text-white">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Ready to Land Your Dream Job?
            </h2>
            <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of job seekers who use Job Magnet to streamline their application process
              and increase their success rate.
            </p>
            <Button
              size="lg"
              onClick={() => router.push("/sign-up")}
              className="bg-white text-blue-600 hover:bg-blue-50 gap-2"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2025 Job Magnet. Built with Next.js, Convex, and AI.</p>
        </div>
      </footer>
    </div>
  );
}

/**
 * Feature Card Component
 */
function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
      }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="group p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-blue-600 dark:hover:border-blue-500 hover:shadow-xl transition-all"
    >
      <motion.div
        className="mb-4 inline-block p-3 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl"
        whileHover={{ scale: 1.1 }}
      >
        {icon}
      </motion.div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </motion.div>
  );
}
