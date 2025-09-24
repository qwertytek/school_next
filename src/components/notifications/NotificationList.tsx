import React, { useEffect, useState } from "react";
import NotificationItem from "./NotificationItem";

interface NotificationListProps {
  userId: string;
  read?: boolean;
}

export const NotificationList: React.FC<NotificationListProps> = ({ userId, read }) => {
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchNotifications() {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), userId });
      if (typeof read === "boolean") params.append("read", String(read));
      const res = await fetch(`/api/notifications?${params.toString()}`);
      const data = await res.json();
      setNotifications(data.notifications || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setLoading(false);
    }
    fetchNotifications();
  }, [userId, read, page]);

  return (
    <div>
      {loading ? (
        <div>Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div>No notifications found.</div>
      ) : (
        <ul className="space-y-2">
          {notifications.map((notification: any) => (
            <NotificationItem key={notification.id} notification={notification} />
          ))}
        </ul>
      )}
      <div className="flex justify-center gap-2 mt-4">
        <button
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
          onClick={() => setPage(page - 1)}
          disabled={page <= 1}
        >
          Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
          onClick={() => setPage(page + 1)}
          disabled={page >= totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};
