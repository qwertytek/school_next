import React, { useState } from "react";
import { navigateTo } from "../../lib/navigation";


interface SubscriptionButtonProps {
  courseId: string;
  userId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}

const SubscriptionButton: React.FC<SubscriptionButtonProps> = ({ courseId, userId, priceId, successUrl, cancelUrl }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubscribe = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/subscriptions/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, userId, priceId, successUrl, cancelUrl }),
      });
      const data = await res.json();
      if (data.url) {
        navigateTo(data.url);
      } else {
        setError(data.error || "Failed to create Stripe session");
      }
    } catch (err: any) {
      setError(err.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleSubscribe}
        disabled={loading}
        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
      >
        {loading ? "Redirecting..." : "Subscribe"}
      </button>
      {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
    </div>
  );
};

export default SubscriptionButton;
