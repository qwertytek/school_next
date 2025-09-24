import React from "react";

interface NotificationItemProps {
  notification: {
    id: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
  };
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification }) => {
  return (
    <li className={`p-4 border rounded ${notification.read ? 'bg-gray-100' : 'bg-white'}`}>
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-base">{notification.title}</h3>
          <p className="text-sm text-gray-700">{notification.message}</p>
        </div>
        {!notification.read && (
          <span className="inline-block bg-blue-500 text-white text-xs px-2 py-0.5 rounded">Unread</span>
        )}
      </div>
      <div className="text-xs text-gray-500 mt-2">{new Date(notification.createdAt).toLocaleString()}</div>
    </li>
  );
};

export default NotificationItem;
