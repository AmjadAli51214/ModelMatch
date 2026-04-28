"use client";

import { useState } from "react";
import { FormEvent } from "react";

type RecommendedModel = {
  _id: string;
  name: string;
  provider: string;
  benchmarks?: Record<string, number>;
  useCases: string[];
  securityRating: "safe" | "caution" | "avoid";
  costTier: "free" | "low" | "medium" | "high";
  dataRetention: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type SuggestedStack = {
  id: string;
  name: string;
  description: string;
  fitScore: number;
  reason: string;
  tools: {
    frontend: string;
    backend: string;
    database: string;
    hosting: string;
    auth: string;
    ai: string;
  };
  scores: {
    security: number;
    reliability: number;
    accuracy: number;
    speed: number;
    efficiency: number;
  };
  studentPerks: string[];
};

type LifecycleStep = {
  phase: string;
  action: string;
};

export default function ModelWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [projectType, setProjectType] = useState("");
  const [budget, setBudget] = useState("");
  const [isStudent, setIsStudent] = useState(false);
  const [sensitiveData, setSensitiveData] = useState(false);
  const [performance, setPerformance] = useState<
    "speed" | "accuracy" | "balanced" | ""
  >("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RecommendedModel[]>([]);
  const [suggestedStacks, setSuggestedStacks] = useState<SuggestedStack[]>([]);
  const [lifecycleGuide, setLifecycleGuide] = useState<LifecycleStep[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!projectType || !budget || !performance) {
      setError("Please complete all required steps");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectType,
          budget,
          isStudent,
          sensitiveData,
          performance,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to get recommendations");
      }

      const data = await response.json();
      setResults(data.models || []);
  setSuggestedStacks(data.suggestedStacks || []);
  setLifecycleGuide(data.lifecycleGuide || []);
      setHasSearched(true);
      setCurrentStep(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Let&apos;s find the best AI model for your needs
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Project Type */}
        {currentStep >= 1 && (
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-gray-900 dark:bg-white text-white dark:text-black font-bold rounded-full">
                1
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Project Type
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  What type of project are you building?
                </p>
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-white"
                >
                  <option value="">Select your project type...</option>
                  <option value="app">Web App</option>
                  <option value="security">Security/Compliance</option>
                  <option value="data">Data Analysis</option>
                  <option value="multilingual">Multilingual</option>
                  <option value="visual">Computer Vision</option>
                  <option value="agent">Agentic</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Budget */}
        {currentStep >= 2 && (
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-gray-900 dark:bg-white text-white dark:text-black font-bold rounded-full">
                2
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Budget
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  What&apos;s your budget range?
                </p>
                <div className="space-y-2">
                  {[
                    { value: "free", label: "Free" },
                    { value: "low", label: "Low ($1-100/month)" },
                    { value: "medium", label: "Medium ($100-1000/month)" },
                    { value: "high", label: "High ($1000+/month)" },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center">
                      <input
                        type="radio"
                        name="budget"
                        value={option.value}
                        checked={budget === option.value}
                        onChange={(e) => setBudget(e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="ml-2 text-gray-700 dark:text-gray-300">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>

                <div className="mt-6 border-t border-gray-200 dark:border-gray-800 pt-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Are you a student?
                  </p>
                  <div className="flex gap-5">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="student"
                        checked={isStudent}
                        onChange={() => setIsStudent(true)}
                        className="w-4 h-4"
                      />
                      <span className="ml-2 text-gray-700 dark:text-gray-300">Yes</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="student"
                        checked={!isStudent}
                        onChange={() => setIsStudent(false)}
                        className="w-4 h-4"
                      />
                      <span className="ml-2 text-gray-700 dark:text-gray-300">No</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Data Privacy */}
        {currentStep >= 3 && (
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-gray-900 dark:bg-white text-white dark:text-black font-bold rounded-full">
                3
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Data Privacy
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Do you handle sensitive data?
                </p>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={sensitiveData}
                      onChange={(e) => setSensitiveData(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span className="ml-2 text-gray-700 dark:text-gray-300">
                      Yes, I handle sensitive data
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Performance Requirements */}
        {currentStep >= 4 && (
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-gray-900 dark:bg-white text-white dark:text-black font-bold rounded-full">
                4
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Performance Requirements
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  What&apos;s most important?
                </p>
                <div className="space-y-2">
                  {["Speed", "Accuracy", "Balanced"].map((option) => (
                    <label key={option} className="flex items-center">
                      <input
                        type="radio"
                        name="performance"
                        value={option.toLowerCase()}
                        checked={performance === option.toLowerCase()}
                        onChange={(e) => setPerformance(e.target.value as "speed" | "accuracy" | "balanced" | "" )}
                        className="w-4 h-4"
                      />
                      <span className="ml-2 text-gray-700 dark:text-gray-300">
                        {option}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Review & Get Results */}
        {currentStep >= 5 && (
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-gray-900 dark:bg-white text-white dark:text-black font-bold rounded-full">
                5
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Review & Compare
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Ready to see recommendations?
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-4 justify-between">
          <button
            type="button"
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
            className="px-6 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Previous
          </button>

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(currentStep + 1)}
              className="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-black font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-black font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Loading..." : "Get Recommendations"}
            </button>
          )}
        </div>
      </form>

      {/* Results Section */}
      {hasSearched && (results.length > 0 || suggestedStacks.length > 0) && (
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Recommended Models
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
            These are tailored to your project type, budget, privacy needs, and performance preference.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {results.map((model) => (
              <div
                key={model._id}
                className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 hover:border-gray-300 dark:hover:border-gray-700 transition-colors"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  {model.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  {model.provider}
                </p>

                {/* Use Cases */}
                {model.useCases.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                      Use Cases
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {model.useCases.slice(0, 2).map((useCase) => (
                        <span
                          key={useCase}
                          className="text-xs bg-gray-200 dark:bg-gray-800 px-2 py-1 rounded"
                        >
                          {useCase}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Cost & Security */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Cost:</span>
                    <span className="font-medium text-gray-900 dark:text-white capitalize">
                      {model.costTier}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Security:</span>
                    <span
                      className={`font-medium ${
                        model.securityRating === "safe"
                          ? "text-green-600"
                          : model.securityRating === "caution"
                            ? "text-yellow-600"
                            : "text-red-600"
                      }`}
                    >
                      {model.securityRating}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Data Retention:
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {model.dataRetention ? "Yes" : "No"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {suggestedStacks.length > 0 && (
            <div className="mt-10">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                Top 3 Suggested Stacks
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Shortlisted by security, reliability, accuracy, speed, and efficiency.
              </p>

              <div className="space-y-4">
                {suggestedStacks.map((stack, index) => (
                  <div
                    key={stack.id}
                    className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6"
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1">
                          Rank #{index + 1}
                        </p>
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {stack.name}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {stack.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500 dark:text-gray-400">Fit score</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                          {stack.fitScore}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">{stack.reason}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mb-4">
                      <p className="text-gray-700 dark:text-gray-300">
                        <span className="font-semibold">Frontend:</span> {stack.tools.frontend}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        <span className="font-semibold">Backend:</span> {stack.tools.backend}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        <span className="font-semibold">Database:</span> {stack.tools.database}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        <span className="font-semibold">Hosting:</span> {stack.tools.hosting}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        <span className="font-semibold">Auth:</span> {stack.tools.auth}
                      </p>
                      <p className="text-gray-700 dark:text-gray-300">
                        <span className="font-semibold">AI:</span> {stack.tools.ai}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs mb-4">
                      <div className="rounded border border-gray-200 dark:border-gray-800 p-2 text-center">
                        <p className="text-gray-500 dark:text-gray-400">Security</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{stack.scores.security}</p>
                      </div>
                      <div className="rounded border border-gray-200 dark:border-gray-800 p-2 text-center">
                        <p className="text-gray-500 dark:text-gray-400">Reliability</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{stack.scores.reliability}</p>
                      </div>
                      <div className="rounded border border-gray-200 dark:border-gray-800 p-2 text-center">
                        <p className="text-gray-500 dark:text-gray-400">Accuracy</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{stack.scores.accuracy}</p>
                      </div>
                      <div className="rounded border border-gray-200 dark:border-gray-800 p-2 text-center">
                        <p className="text-gray-500 dark:text-gray-400">Speed</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{stack.scores.speed}</p>
                      </div>
                      <div className="rounded border border-gray-200 dark:border-gray-800 p-2 text-center">
                        <p className="text-gray-500 dark:text-gray-400">Efficiency</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{stack.scores.efficiency}</p>
                      </div>
                    </div>

                    {isStudent && stack.studentPerks.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">
                          Student-friendly perks
                        </p>
                        <ul className="space-y-1">
                          {stack.studentPerks.map((perk) => (
                            <li key={perk} className="text-sm text-gray-700 dark:text-gray-300">
                              • {perk}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {lifecycleGuide.length > 0 && (
            <div className="mt-10">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                Development Lifecycle Guide
              </h3>
              <div className="space-y-3">
                {lifecycleGuide.map((step) => (
                  <div
                    key={step.phase}
                    className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-black p-4"
                  >
                    <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                      {step.phase}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{step.action}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reset Button */}
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => {
                setCurrentStep(1);
                setProjectType("");
                setBudget("");
                setIsStudent(false);
                setSensitiveData(false);
                setPerformance("");
                setResults([]);
                setSuggestedStacks([]);
                setLifecycleGuide([]);
                setHasSearched(false);
                setError("");
              }}
              className="px-6 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
            >
              New Search
            </button>
          </div>
        </div>
      )}

      {hasSearched && results.length === 0 && !loading && !error && (
        <div className="mt-12 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 p-6 text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No models matched your filters
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Try changing budget or sensitive data option, then search again.
          </p>
        </div>
      )}
    </div>
  );
}
