import { useEffect, useState } from "react";
import { BellIcon } from "@heroicons/react/24/outline";
import api from "../services/api";

export default function NotificationBell() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    const res = await api.get(`/notifications/${user.id}`);
    setNotifications(res.data);
  };

  const markAsRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    fetchNotifications();
  };

  return (
    <div className="relative">
      <button className="relative">
        <BellIcon className="w-6 h-6 text-gray-600" />
        {notifications.filter(n => !n.is_read).length > 0 && (
          <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full"></span>
        )}
      </button>
      <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-lg z-50">
        {notifications.length === 0 ? (
          <p className="p-4 text-gray-500">No notifications</p>
        ) : (
          <ul>
            {notifications.map(n => (
              <li
                key={n.id}
                className={`p-3 border-b cursor-pointer ${n.is_read ? "bg-gray-50" : "bg-blue-50"}`}
                onClick={() => markAsRead(n.id)}
              >
                <p className="text-sm">{n.message}</p>
                <span className="text-xs text-gray-400">{new Date(n.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
