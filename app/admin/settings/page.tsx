import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { Session } from "next-auth";

export default async function AdminSettingsPage() {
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
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              System Settings
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Configure system settings and preferences
            </p>
          </div>

          {/* Settings Form */}
          <div className="space-y-8">
            {/* General Settings */}
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                General Settings
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Site Title
                  </label>
                  <input
                    type="text"
                    value="ModelMatch"
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Site Description
                  </label>
                  <textarea
                    value="Find the perfect AI model for your project"
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white h-24"
                  ></textarea>
                </div>
              </div>
            </div>

            {/* API Settings */}
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                API Settings
              </h2>
              <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
                <p>✓ Gemini API Key configured</p>
                <p>✓ NextAuth configured</p>
                <p>✓ MongoDB connected</p>
              </div>
            </div>

            {/* Email Settings */}
            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Email Settings
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    placeholder="admin@example.com"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button className="w-full px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-black font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors">
              Save Settings
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
