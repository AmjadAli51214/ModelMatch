"use client";

import {
  useState,
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
} from "react";

interface FeedbackFormProps {
  onClose: () => void;
}

export default function FeedbackForm({ onClose }: FeedbackFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    });
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPos({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (rating === 0) {
      setError("Please select a rating.");
      return;
    }
    if (comment.length < 10) {
      setError("Comment must be at least 10 characters long.");
      return;
    }

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });

      const data: { message?: string } = await res.json();

      if (res.ok) {
        setSuccessMessage(data.message ?? "Feedback submitted successfully.");
        setComment("");
        setRating(0);
        setTimeout(() => {
          onClose();
          setSuccessMessage("");
        }, 2000);
      } else {
        setError(data.message || "Failed to submit feedback.");
      }
    } catch {
      setError("An unexpected error occurred.");
    }
  };

  const containerStyle: CSSProperties = {
    position: "fixed",
    top: "25%",
    left: "50%",
    transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
    zIndex: 50,
    cursor: isDragging ? "grabbing" : "default",
  };

  if (successMessage) {
    return (
      <div
        style={containerStyle}
        className="bg-white rounded-lg shadow-xl w-full max-w-md"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="handle bg-indigo-600 p-4 rounded-t-lg cursor-move flex justify-between items-center"
          onMouseDown={handleMouseDown}
        >
          <h3 className="font-bold text-lg text-white">Feedback</h3>
        </div>
        <div className="p-6 text-center">
          <p className="text-green-600 font-semibold">{successMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={containerStyle}
      className="bg-white rounded-lg shadow-xl w-full max-w-md"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="handle bg-indigo-600 p-4 rounded-t-lg cursor-move flex justify-between items-center"
        onMouseDown={handleMouseDown}
      >
        <h3 className="font-bold text-lg text-white">Share Your Feedback</h3>
        <button
          onClick={onClose}
          className="p-1 border-2 border-red-400 rounded-full text-red-400 hover:bg-red-400 hover:text-white transition-colors"
          type="button"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            How would you rate our website?
          </label>
          <div className="flex space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className={`text-3xl ${
                  star <= rating ? "text-yellow-400" : "text-gray-300"
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="comment"
            className="block text-sm font-medium text-gray-700"
          >
            Your comments
          </label>
          <textarea
            id="comment"
            rows={4}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Tell us what you think..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
          >
            Submit Feedback
          </button>
        </div>
      </form>
    </div>
  );
}
