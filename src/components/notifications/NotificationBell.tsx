import React, { useEffect, useState } from "react";
import Link from "next/link";

interface NotificationBellProps {
  userId: string;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ userId }) => {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    async function fetchUnreadCount() {
      const res = await fetch(`/api/notifications?read=false&userId=${userId}`);
      const data = await res.json();
      setUnreadCount(data.notifications?.length || 0);
    }
    fetchUnreadCount();
  }, [userId]);

  return (
    <Link href="/notifications" className="relative inline-block">
      <span className="material-icons text-2xl">notifications</span>
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-2 py-0.5">
          {unreadCount}
        </span>
      )}
    </Link>
  );
};
