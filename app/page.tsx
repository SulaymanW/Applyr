import Link from "next/link";
import { ArrowRight, Briefcase, BarChart3, Sparkles, Mail, Calendar } from "lucide-react";

/**
 * Landing Page
 * Features hero section, key benefits, and call-to-action
 */
export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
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
        <div className="flex flex-col items-center text-center py-20 animate-fade-in">
          <div className="inline-block mb-4 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
              ✨ AI-Powered Job Tracking
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold max-w-4xl mb-6 leading-tight">
            Never Lose Track of Your{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Dream Job
            </span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mb-10">
            Intelligent job application tracker with AI-powered insights, resume optimization,
            and email integration. Manage your entire job search in one place.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/sign-up"
              className="group px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-2xl transition-all flex items-center justify-center space-x-2"
            >
              <span>Start For Free</span>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/dashboard"
              className="px-8 py-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg font-medium hover:border-blue-600 dark:hover:border-blue-500 transition-colors"
            >
              View Demo
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 py-20 max-w-6xl mx-auto">
          <FeatureCard
            icon={<Sparkles className="h-8 w-8 text-purple-600" />}
            title="AI-Powered Insights"
            description="Get resume optimization suggestions, cover letter generation, and job match scoring powered by advanced AI."
          />
          <FeatureCard
            icon={<Mail className="h-8 w-8 text-blue-600" />}
            title="Email Integration"
            description="Automatically track status updates from job emails. Never miss an interview invitation again."
          />
          <FeatureCard
            icon={<BarChart3 className="h-8 w-8 text-green-600" />}
            title="Analytics & Reports"
            description="Visualize your job search progress with detailed analytics and conversion rate tracking."
          />
          <FeatureCard
            icon={<Calendar className="h-8 w-8 text-orange-600" />}
            title="Interview Management"
            description="Schedule interviews, set reminders, and integrate with Google Calendar seamlessly."
          />
          <FeatureCard
            icon={<Briefcase className="h-8 w-8 text-indigo-600" />}
            title="Application Tracking"
            description="Organize applications with Kanban boards, timelines, and customizable status tracking."
          />
          <FeatureCard
            icon={<Sparkles className="h-8 w-8 text-pink-600" />}
            title="Smart Autofill"
            description="Chrome extension to auto-fill job applications with your saved profile information."
          />
        </div>

        {/* CTA Section */}
        <div className="py-20 text-center">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 max-w-4xl mx-auto text-white">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Ready to Land Your Dream Job?
            </h2>
            <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of job seekers who use Job Magnet to streamline their application process
              and increase their success rate.
            </p>
            <Link
              href="/sign-up"
              className="inline-flex items-center space-x-2 px-8 py-4 bg-white text-blue-600 rounded-lg font-medium hover:shadow-2xl transition-all"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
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
    <div className="group p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-blue-600 dark:hover:border-blue-500 hover:shadow-xl transition-all">
      <div className="mb-4 inline-block p-3 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
