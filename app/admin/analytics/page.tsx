import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { Session } from "next-auth";

export default async function AdminAnalyticsPage() {
  const session = (await getServerSession(authOptions)) as (Session & {
    user: { role?: string };
  }) | null;

  if (!session?.user?.role || session.user.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col">
      {/* Content */}
      <main className="flex-1 px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Analytics & Metrics
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              View usage statistics and user activity
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[
              { label: "Total Users", value: "0" },
              { label: "Active Sessions", value: "0" },
              { label: "API Calls (24h)", value: "0" },
              { label: "Avg. Response Time", value: "0ms" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6"
              >
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Charts Placeholder */}
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Usage Over Time
            </h2>
            <div className="h-96 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
              <p className="text-gray-600 dark:text-gray-400">
                Chart visualization coming soon
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
