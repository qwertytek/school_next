import React, { useState } from "react";

interface CancelSubscriptionButtonProps {
  courseId: string;
  onCancel?: () => void;
}

const CancelSubscriptionButton: React.FC<CancelSubscriptionButtonProps> = ({ courseId, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleCancel = async () => {
    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch("/api/subscriptions/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
        if (onCancel) onCancel();
      } else {
        setError(data.error || "Failed to cancel subscription");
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
        onClick={handleCancel}
        disabled={loading || success}
        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
      >
        {loading ? "Cancelling..." : success ? "Cancelled" : "Cancel Subscription"}
      </button>
      {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
    </div>
  );
};

export default CancelSubscriptionButton;
