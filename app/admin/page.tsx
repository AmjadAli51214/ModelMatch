import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { Session } from "next-auth";

export default async function AdminPanel() {
  const session = (await getServerSession(authOptions)) as (Session & {
    user: { role?: string };
  }) | null;

  // Redirect if not admin
  if (!session?.user?.role || session.user.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col">
      <main className="flex-1 px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-6">
              ← Back to Home
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Admin Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage users, models, and system settings
            </p>
          </div>
          {/* Admin Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Users Management */}
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Users Management
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                View and manage all users in the system
              </p>
              <Link
                href="/admin/users"
                className="inline-block px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 rounded-lg transition-colors"
              >
                Manage Users
              </Link>
            </div>
            {/* AI Models Management */}
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                AI Models
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Add, edit, and manage AI models in the database
              </p>
              <Link
                href="/admin/models"
                className="inline-block px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 rounded-lg transition-colors"
              >
                Manage Models
              </Link>
            </div>
            {/* Analytics & Metrics */}
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Analytics
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                View usage statistics and user activity
              </p>
              <Link
                href="/admin/analytics"
                className="inline-block px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 rounded-lg transition-colors"
              >
                View Analytics
              </Link>
            </div>
            {/* Benchmarks Management */}
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Benchmarks
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Manage model performance benchmarks
              </p>
              <Link
                href="/admin/benchmarks"
                className="inline-block px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 rounded-lg transition-colors"
              >
                Manage Benchmarks
              </Link>
            </div>
            {/* System Settings */}
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Settings
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Configure system settings and preferences
              </p>
              <Link
                href="/admin/settings"
                className="inline-block px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 rounded-lg transition-colors"
              >
                System Settings
              </Link>
            </div>
            {/* Activity Log */}
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Activity Log
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Review system activity and audit logs
              </p>
              <Link
                href="/admin/activity"
                className="inline-block px-4 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 rounded-lg transition-colors"
              >
                View Activity
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
