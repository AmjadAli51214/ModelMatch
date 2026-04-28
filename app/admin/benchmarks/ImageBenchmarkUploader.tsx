"use client";

import React, { useState } from "react";

interface ParsedBenchmark {
  modelName: string;
  provider: string;
  costTier: string;
  securityRating: string;
  dataRetention: string;
  useCases: string;
  agenticCoding?: number;
  cybersecurity?: number;
  visualReasoning?: number;
  graduateReasoning?: number;
  multilingual?: number;
}

const initialParsed: ParsedBenchmark = {
  modelName: "",
  provider: "",
  costTier: "",
  securityRating: "",
  dataRetention: "",
  useCases: "",
};

export default function ImageBenchmarkUploader() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedBenchmark>(initialParsed);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setParsed(initialParsed);
      setError(null);
      setSuccess(false);
    }
  };

  const handleParse = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const formData = new FormData();
      formData.append("image", image);
      // Call Gemini API route
      const res = await fetch("/api/gemini/analyze", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to parse image");
      const data = await res.json();
      setParsed(data);
    } catch (err: any) {
      setError("Could not parse image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParsed((prev) => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParsed((prev) => ({ ...prev, [name]: value ? Number(value) : undefined }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/admin/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      if (!res.ok) throw new Error("Failed to add model");
      setSuccess(true);
    } catch (err: any) {
      setError("Could not add model. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-4 border rounded bg-white shadow">
      <h2 className="text-xl font-bold mb-4">Add Benchmark via Image</h2>
      <input type="file" accept="image/*" onChange={handleImageChange} />
      {preview && (
        <div className="my-4">
          <img src={preview} alt="Preview" className="max-h-48 mx-auto" />
        </div>
      )}
      <button
        className="px-4 py-2 bg-blue-600 text-white rounded mb-4"
        onClick={handleParse}
        disabled={!image || loading}
      >
        {loading ? "Parsing..." : "Parse Image"}
      </button>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form
        className="grid grid-cols-1 gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <label>
          Model Name *
          <input
            name="modelName"
            value={parsed.modelName}
            onChange={handleInputChange}
            required
            className="border rounded px-2 py-1 w-full"
          />
        </label>
        <label>
          Provider *
          <input
            name="provider"
            value={parsed.provider}
            onChange={handleInputChange}
            required
            className="border rounded px-2 py-1 w-full"
          />
        </label>
        <label>
          Cost Tier *
          <input
            name="costTier"
            value={parsed.costTier}
            onChange={handleInputChange}
            required
            className="border rounded px-2 py-1 w-full"
            placeholder="Free, low, medium, high"
          />
        </label>
        <label>
          Security Rating *
          <input
            name="securityRating"
            value={parsed.securityRating}
            onChange={handleInputChange}
            required
            className="border rounded px-2 py-1 w-full"
            placeholder="Safe, caution, avoid"
          />
        </label>
        <label>
          Data Retention
          <input
            name="dataRetention"
            value={parsed.dataRetention}
            onChange={handleInputChange}
            className="border rounded px-2 py-1 w-full"
            placeholder="No/Yes"
          />
        </label>
        <label>
          Use Cases (comma separated)
          <input
            name="useCases"
            value={parsed.useCases}
            onChange={handleInputChange}
            className="border rounded px-2 py-1 w-full"
            placeholder="e.g. coding, security, data analysis"
          />
        </label>
        <label>
          Agentic Coding (0-100)
          <input
            name="agenticCoding"
            type="number"
            min={0}
            max={100}
            value={parsed.agenticCoding ?? ""}
            onChange={handleNumberChange}
            className="border rounded px-2 py-1 w-full"
          />
        </label>
        <label>
          Cybersecurity (0-100)
          <input
            name="cybersecurity"
            type="number"
            min={0}
            max={100}
            value={parsed.cybersecurity ?? ""}
            onChange={handleNumberChange}
            className="border rounded px-2 py-1 w-full"
          />
        </label>
        <label>
          Visual Reasoning (0-100)
          <input
            name="visualReasoning"
            type="number"
            min={0}
            max={100}
            value={parsed.visualReasoning ?? ""}
            onChange={handleNumberChange}
            className="border rounded px-2 py-1 w-full"
          />
        </label>
        <label>
          Graduate Reasoning (0-100)
          <input
            name="graduateReasoning"
            type="number"
            min={0}
            max={100}
            value={parsed.graduateReasoning ?? ""}
            onChange={handleNumberChange}
            className="border rounded px-2 py-1 w-full"
          />
        </label>
        <label>
          Multilingual (0-100)
          <input
            name="multilingual"
            type="number"
            min={0}
            max={100}
            value={parsed.multilingual ?? ""}
            onChange={handleNumberChange}
            className="border rounded px-2 py-1 w-full"
          />
        </label>
        <button
          type="submit"
          className="px-4 py-2 bg-green-600 text-white rounded mt-2"
          disabled={loading}
        >
          {loading ? "Adding..." : "Add/Approve Model"}
        </button>
        {success && <div className="text-green-600">Model added successfully!</div>}
      </form>
    </div>
  );
}
