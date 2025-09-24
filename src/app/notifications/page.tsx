import React, { useState } from "react";
import { NotificationList } from "@/components/notifications/NotificationList";
import { useSession } from "next-auth/react";

const NotificationPage: React.FC = () => {
  const { data: session } = useSession();
  const [filter, setFilter] = useState<'all' | 'read' | 'unread'>('all');

  if (!session?.user) {
    return <div className="p-8 text-center">Please log in to view notifications.</div>;
  }

  let read: boolean | undefined;
  if (filter === 'read') read = true;
  if (filter === 'unread') read = false;

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Notifications</h1>
      <div className="flex gap-2 mb-4">
        <button
          className={`px-3 py-1 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        <button
          className={`px-3 py-1 rounded ${filter === 'unread' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setFilter('unread')}
        >
          Unread
        </button>
        <button
          className={`px-3 py-1 rounded ${filter === 'read' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setFilter('read')}
        >
          Read
        </button>
      </div>
      <NotificationList userId={session.user.id} read={read} />
    </div>
  );
};

export default NotificationPage;
