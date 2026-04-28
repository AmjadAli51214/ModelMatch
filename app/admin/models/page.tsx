"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Benchmarks = {
  agenticCoding?: number;
  cybersecurity?: number;
  visualReasoning?: number;
  graduateReasoning?: number;
  multilingual?: number;
};

type AIModel = {
  _id: string;
  name: string;
  provider: string;
  costTier: "free" | "low" | "medium" | "high";
  securityRating: "safe" | "caution" | "avoid";
  dataRetention: boolean;
  benchmarks?: Benchmarks;
  useCases: string[];
};

const emptyForm = {
  name: "",
  provider: "",
  costTier: "free" as const,
  securityRating: "safe" as const,
  dataRetention: false,
  useCases: "",
  benchmarks: {
    agenticCoding: "",
    cybersecurity: "",
    visualReasoning: "",
    graduateReasoning: "",
    multilingual: "",
  },
};

export default function AdminModelsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [models, setModels] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [modelToDelete, setModelToDelete] = useState<string | null>(null);

  const fetchModels = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/models");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setModels(data.models);
    } catch {
      setError("Failed to load models.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }
    if (status === "authenticated") {
      const role = (session?.user as { role?: string })?.role;
      if (role !== "admin") {
        router.push("/");
        return;
      }
      // Avoid calling setState synchronously in effect
      // Schedule fetchModels after effect
      setTimeout(() => {
        fetchModels();
      }, 0);
    }
  }, [status, router, session?.user]);

  const handleDelete = async () => {
    if (!modelToDelete) return;
    try {
      const res = await fetch("/api/admin/models", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelId: modelToDelete }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccessMsg("Model deleted successfully!");
      setDeleteModalOpen(false);
      setModelToDelete(null);
      fetchModels();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch {
      setError("Failed to delete model.");
      setDeleteModalOpen(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim() || form.name.length < 2) {
      setFormError("Model name must be at least 2 characters.");
      return;
    }
    if (!form.provider.trim()) {
      setFormError("Provider is required.");
      return;
    }

    const benchmarks: Benchmarks = {};
    if (form.benchmarks.agenticCoding)
      benchmarks.agenticCoding = Number(form.benchmarks.agenticCoding);
    if (form.benchmarks.cybersecurity)
      benchmarks.cybersecurity = Number(form.benchmarks.cybersecurity);
    if (form.benchmarks.visualReasoning)
      benchmarks.visualReasoning = Number(form.benchmarks.visualReasoning);
    if (form.benchmarks.graduateReasoning)
      benchmarks.graduateReasoning = Number(form.benchmarks.graduateReasoning);
    if (form.benchmarks.multilingual)
      benchmarks.multilingual = Number(form.benchmarks.multilingual);

    const payload = {
      name: form.name.trim(),
      provider: form.provider.trim(),
      costTier: form.costTier,
      securityRating: form.securityRating,
      dataRetention: form.dataRetention,
      useCases: form.useCases
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      benchmarks:
        Object.keys(benchmarks).length > 0 ? benchmarks : undefined,
    };

    setFormLoading(true);
    try {
      const res = await fetch("/api/admin/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add model.");
      setSuccessMsg("Model added successfully!");
      setShowModal(false);
      setForm(emptyForm);
      fetchModels();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to add model.");
    } finally {
      setFormLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col">
      <main className="flex-1 px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-6"
          >
            ← Back to Admin
          </Link>

          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                AI Models
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Add, edit, and manage AI models in the database
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-black font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
            >
              + Add Model
            </button>
          </div>

          {successMsg && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
              {successMsg}
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Model Name</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Provider</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Cost Tier</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Security</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Data Retention</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
                        Loading models...
                      </td>
                    </tr>
                  ) : models.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-sm text-gray-500">
                        No models found. Add your first model!
                      </td>
                    </tr>
                  ) : (
                    models.map((model) => (
                      <tr key={model._id} className="hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{model.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{model.provider}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                            {model.costTier}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            model.securityRating === "safe"
                              ? "bg-green-100 text-green-700"
                              : model.securityRating === "caution"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                            {model.securityRating}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                          {model.dataRetention ? "Yes" : "No"}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <button
                            onClick={() => { setModelToDelete(model._id); setDeleteModalOpen(true); }}
                            className="px-3 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-500">
            Total models: {models.length}
          </p>
        </div>
      </main>


      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add New Model</h2>
                <button
                  onClick={() => { setShowModal(false); setFormError(""); setForm(emptyForm); }}
                  className="text-gray-500 hover:text-gray-900"
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Model Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                    placeholder="e.g. GPT-4o"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Provider *
                  </label>
                  <input
                    type="text"
                    value={form.provider}
                    onChange={(e) => setForm({ ...form, provider: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                    placeholder="e.g. OpenAI"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Cost Tier *
                    </label>
                    <select
                      value={form.costTier}
                      onChange={(e) => setForm({ ...form, costTier: e.target.value as typeof form.costTier })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                    >
                      <option value="free">Free</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Security Rating *
                    </label>
                    <select
                      value={form.securityRating}
                      onChange={(e) => setForm({ ...form, securityRating: e.target.value as typeof form.securityRating })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                    >
                      <option value="safe">Safe</option>
                      <option value="caution">Caution</option>
                      <option value="avoid">Avoid</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Data Retention
                  </label>
                  <select
                    value={form.dataRetention ? "true" : "false"}
                    onChange={(e) => setForm({ ...form, dataRetention: e.target.value === "true" })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                  >
                    <option value="false">No — does not train on inputs</option>
                    <option value="true">Yes — trains on inputs</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Use Cases (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.useCases}
                    onChange={(e) => setForm({ ...form, useCases: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                    placeholder="e.g. coding, security, data analysis"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Benchmarks (0-100, optional)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key: "agenticCoding", label: "Agentic Coding" },
                      { key: "cybersecurity", label: "Cybersecurity" },
                      { key: "visualReasoning", label: "Visual Reasoning" },
                      { key: "graduateReasoning", label: "Graduate Reasoning" },
                      { key: "multilingual", label: "Multilingual" },
                    ].map(({ key, label }) => (
                      <div key={key}>
                        <label className="block text-xs text-gray-500 mb-1">{label}</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={form.benchmarks[key as keyof typeof form.benchmarks]}
                          onChange={(e) => setForm({
                            ...form,
                            benchmarks: { ...form.benchmarks, [key]: e.target.value }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                          placeholder="0-100"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {formError && (
                  <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{formError}</p>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowModal(false); setFormError(""); setForm(emptyForm); }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 disabled:opacity-50"
                  >
                    {formLoading ? "Adding..." : "Add Model"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                Delete Model
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Are you sure you want to delete this model? 
                This action cannot be undone.
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => { setDeleteModalOpen(false); setModelToDelete(null); }}
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}