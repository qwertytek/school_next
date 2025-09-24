import React from "react";
import Link from "next/link";
import SubscriptionButton from "./SubscriptionButton";

interface SubscriptionPromptProps {
  courseId: string;
  message?: string;
}

export const SubscriptionPrompt: React.FC<SubscriptionPromptProps> = ({ courseId, message }) => {
  return (
    <div className="border border-yellow-400 bg-yellow-50 rounded p-6 text-center flex flex-col items-center gap-4">
      <h2 className="text-lg font-semibold text-yellow-700">{message || "Subscribe to access this content"}</h2>
      <SubscriptionButton courseId={courseId} />
      <p className="text-sm text-gray-600">Already subscribed? <Link href="/dashboard/courses" className="underline">Go to your courses</Link></p>
    </div>
  );
};
