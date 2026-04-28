import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { Session } from "next-auth";
import connectDB from "@/lib/db";
import User from "@/models/User";

type UserRecord = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt: Date;
};

export default async function AdminUsersPage() {
  const session = (await getServerSession(authOptions)) as (Session & {
    user: { role?: string };
  }) | null;

  if (!session?.user?.role || session.user.role !== "admin") {
    redirect("/");
  }

  await connectDB();
  const users = (await User.find({})
    .sort({ createdAt: -1 })
    .lean()) as unknown as UserRecord[];

  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col">
      {/* Content */}
      <main className="flex-1 px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Users Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              View and manage all users in the system
            </p>
          </div>

          {/* Users Table */}
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {users.length === 0 ? (
                    <tr>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                        No users found
                      </td>
                      <td colSpan={4}></td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr
                        key={String(user._id)}
                        className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      >
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                          {user.name || "-"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="inline-flex rounded-full px-2 py-1 text-xs font-medium bg-gray-200 text-gray-900 dark:bg-gray-800 dark:text-gray-100 capitalize">
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          -
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            Showing {users.length} user{users.length === 1 ? "" : "s"}
          </p>
        </div>
      </main>
    </div>
  );
}
