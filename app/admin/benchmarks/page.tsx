
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { Session } from "next-auth";
import React, { useState } from "react";
import dynamic from "next/dynamic";


const ImageBenchmarkUploader = dynamic(() => import("./ImageBenchmarkUploader"), { ssr: false });

export default async function AdminBenchmarksPage() {
  const session = (await getServerSession(authOptions)) as (Session & {
    user: { role?: string };
  }) | null;

  if (!session?.user?.role || session.user.role !== "admin") {
    redirect("/");
  }

  // Modal state must be client-side, so wrap content in a client component
  return <BenchmarksPageContent />;
}

function BenchmarksPageContent() {
  const [showModal, setShowModal] = React.useState(false);

  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col">
      {/* Content */}
      <main className="flex-1 px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Benchmarks
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Manage model performance benchmarks
              </p>
            </div>
            <button
              className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-black font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
              onClick={() => setShowModal(true)}
            >
              Add Benchmark
            </button>
          </div>

          {/* Modal for image upload */}
          {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
              <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-6 max-w-lg w-full relative">
                <button
                  className="absolute top-2 right-2 text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  onClick={() => setShowModal(false)}
                  aria-label="Close"
                >
                  ×
                </button>
                <ImageBenchmarkUploader />
              </div>
            </div>
          )}

          {/* Benchmarks Table */}
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Model
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Agentic Coding
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Cybersecurity
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Visual Reasoning
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  <tr className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                      Loading benchmarks...
                    </td>
                    <td colSpan={4}></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            Benchmark data associated with models can be updated via the models management page
          </p>
        </div>
      </main>
    </div>
  );
}
