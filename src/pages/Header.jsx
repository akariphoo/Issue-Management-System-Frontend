import React, { useEffect, useState } from "react";
import { BellIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Header({ title }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (user) fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get(`/notifications/${user.id}`);
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="flex justify-between items-center mb-8 relative">
      <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
      <div className="flex items-center space-x-4 relative">
        {/* 🔔 Notification Bell */}
        <div className="relative">
          <button onClick={() => setOpen(!open)} className="relative">
            <BellIcon className="w-6 h-6 text-gray-600" />
            {notifications.filter((n) => !n.is_read).length > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-lg z-50">
              {notifications.length === 0 ? (
                <p className="p-4 text-gray-500">No notifications</p>
              ) : (
                <ul className="max-h-64 overflow-y-auto divide-y">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      className={`p-3 hover:bg-gray-100 ${
                        n.is_read ? "bg-gray-50" : "bg-blue-50"
                      }`}
                    >
                      <Link
                        to={`/issues/${n.issue_id}`}
                        onClick={() => markAsRead(n.id)}
                        className="block"
                      >
                        <p className="text-sm text-gray-800">{n.message}</p>
                        <span className="text-xs text-gray-400">
                          {new Date(n.created_at).toLocaleString()}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* User Info */}
        <span className="text-gray-700 font-medium">Hello, {user.name}</span>
        <img
          src={`https://ui-avatars.com/api/?name=${user.name}&background=0D8ABC&color=fff`}
          alt="avatar"
          className="w-10 h-10 rounded-full"
        />
      </div>
    </header>
  );
}
