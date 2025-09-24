import React, { useEffect, useState } from "react";

interface SubscriptionStatusProps {
  courseId: string;
}

const SubscriptionStatus: React.FC<SubscriptionStatusProps> = ({ courseId }) => {
  const [active, setActive] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStatus = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/subscriptions/status?courseId=${courseId}`);
        const data = await res.json();
        if (res.ok) {
          setActive(data.active);
        } else {
          setError(data.error || "Failed to fetch status");
        }
      } catch (err: any) {
        setError(err.message || "Error");
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, [courseId]);

  if (loading) return <span>Checking subscription...</span>;
  if (error) return <span className="text-red-600">{error}</span>;
  return (
    <span className={active ? "text-green-600" : "text-gray-500"}>
      {active ? "Subscribed" : "Not Subscribed"}
    </span>
  );
};

export default SubscriptionStatus;
