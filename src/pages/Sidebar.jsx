import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  HomeIcon,
  UsersIcon,
  UserGroupIcon,
  FolderIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import api from "../services/api"; // your axios instance

export default function Sidebar() {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));
  const [stats, setStats] = useState({});

  useEffect(() => {
    api.get("/sidebar-stats").then((res) => {
      setStats(res.data);
    });
  }, []);

  const isAdmin = user?.role === "admin";
  const isPMOrLead = ["pm", "teamlead"].includes(user?.role);
  const isDeveloper = ["senior-developer", "mid-developer", "junior-developer", "support"].includes(user?.role);

  const menuItems = [
    { name: "Dashboard", path: isAdmin ? "/dashboard" : "/user-dashboard", icon: HomeIcon },

    ...(isAdmin
      ? [
        { name: "Users", path: "/users", icon: UsersIcon, count: stats.users },
        { name: "Teams", path: "/teams", icon: UserGroupIcon, count: stats.teams },
        { name: "Projects", path: "/projects", icon: FolderIcon, count: stats.projects },
        { name: "Project Users", path: "/project-users", icon: FolderIcon },
        { name: "Issues", path: "/issues", icon: ExclamationCircleIcon, count: stats.issues },
      ]
      : isPMOrLead
        ? [
          { name: "My Issues", path: "/my-issues", icon: ExclamationCircleIcon, count: stats.issues },
          { name: "Team Issues", path: "/team-issues", icon: ExclamationCircleIcon, count: stats.team_issues },
          { name: "Projects", path: "/projects", icon: FolderIcon, count: stats.projects },
        ]
        : isDeveloper
          ? [
            { name: "My Issues", path: "/my-issues", icon: ExclamationCircleIcon, count: stats.issues },
            { name: "Projects", path: "/projects", icon: FolderIcon, count: stats.projects },
          ]
          : []),

    { name: "Issue Report", path: "/issue-report", icon: ExclamationCircleIcon },

  ];

  return (
    <aside className="w-64 bg-white shadow-lg flex flex-col justify-between h-screen">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-blue-600 mb-8">Issue Manager</h2>

        <nav className="flex flex-col space-y-2">
          {menuItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center justify-between px-4 py-2 rounded-lg font-medium
                  ${isActive ? "bg-blue-100 text-blue-600" : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"}
                  transition-colors`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5" />
                  {item.name}
                </div>
                {item.count !== undefined && (
                  <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-6 border-t border-gray-200 flex items-center gap-3">
        <img
          src={`https://ui-avatars.com/api/?name=${user.name}&background=0D8ABC&color=fff`}
          alt="avatar"
          className="w-10 h-10 rounded-full"
        />
        <div>
          <p className="text-gray-700 font-medium">{user.name}</p>
          <p className="text-gray-500 text-sm">{user.email}</p>
        </div>
      </div>
    </aside>
  );
}
