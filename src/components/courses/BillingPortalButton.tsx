import React, { useState } from "react";
import { navigateTo } from "../../lib/navigation";


const BillingPortalButton: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleOpenPortal = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/subscriptions/billing-portal");
      const data = await res.json();
      if (res.ok && data.url) {
        navigateTo(data.url);
      } else {
        setError(data.error || "Failed to open billing portal");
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
        onClick={handleOpenPortal}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        {loading ? "Redirecting..." : "Manage Billing"}
      </button>
      {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
    </div>
  );
};

export default BillingPortalButton;
