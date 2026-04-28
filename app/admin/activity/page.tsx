import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { Session } from "next-auth";

export default async function AdminActivityPage() {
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
              Activity Log
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Review system activity and audit logs
            </p>
          </div>

          {/* Activity Timeline */}
          <div className="space-y-4">
            {[
              {
                action: "User logged in",
                user: "user@example.com",
                timestamp: "2 hours ago",
              },
              {
                action: "Model added",
                user: "admin@example.com",
                timestamp: "5 hours ago",
              },
              {
                action: "User signed up",
                user: "newuser@example.com",
                timestamp: "1 day ago",
              },
            ].map((log, idx) => (
              <div
                key={idx}
                className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4 flex items-between"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {log.action}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {log.user}
                  </p>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {log.timestamp}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-sm text-gray-600 dark:text-gray-400">
            Activity log will show detailed system events and user actions
          </p>
        </div>
      </main>
    </div>
  );
}
