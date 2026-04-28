"use client";

import { useEffect, useState } from "react";
import FeedbackForm from "@/app/components/FeedbackForm";

export default function FeedbackTrigger() {
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    const feedbackShown = sessionStorage.getItem("feedbackShown");

    if (!feedbackShown) {
      const timer = setTimeout(() => {
        setShowFeedback(true);
        sessionStorage.setItem("feedbackShown", "true");
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, []);

  if (!showFeedback) {
    return null;
  }

  return <FeedbackForm onClose={() => setShowFeedback(false)} />;
}