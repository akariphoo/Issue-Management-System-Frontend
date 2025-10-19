import React, { useEffect, useState } from "react";
import Layout from "./Layout";
import api from "../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    users: 0,
    teams: 0,
    projects: 0,
    open_issues: 0,
  });
  const [recentIssues, setRecentIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch stats
        const statsRes = await api.get("/admin-dashboard-stats");
        setStats(statsRes.data);

        // Fetch recent issues
        const issuesRes = await api.get("/recent-issues");
        setRecentIssues(issuesRes.data);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statusColor = (status) => {
    switch (status) {
      case "open": return "bg-red-100 text-red-800";
      case "in_progress": return "bg-yellow-100 text-yellow-800";
      case "in_review": return "bg-purple-100 text-purple-800";
      case "resolved": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) return <Layout title="Dashboard">Loading...</Layout>;

  return (
    <Layout title="Dashboard">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="shadow rounded-lg p-6 text-white bg-blue-500 hover:scale-105 transition-transform">
          <h3 className="text-lg font-medium">Users</h3>
          <p className="mt-2 text-3xl font-bold">{stats.users}</p>
        </div>
        <div className="shadow rounded-lg p-6 text-white bg-green-500 hover:scale-105 transition-transform">
          <h3 className="text-lg font-medium">Teams</h3>
          <p className="mt-2 text-3xl font-bold">{stats.teams}</p>
        </div>
        <div className="shadow rounded-lg p-6 text-white bg-purple-500 hover:scale-105 transition-transform">
          <h3 className="text-lg font-medium">Projects</h3>
          <p className="mt-2 text-3xl font-bold">{stats.projects}</p>
        </div>
        <div className="shadow rounded-lg p-6 text-white bg-red-500 hover:scale-105 transition-transform">
          <h3 className="text-lg font-medium">Open Issues</h3>
          <p className="mt-2 text-3xl font-bold">{stats.open_issues}</p>
        </div>
      </div>

      {/* Recent Issues Table */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Recent Issues</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Title</th>
                <th className="px-4 py-2 text-left">Priority</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Assignee</th>
              </tr>
            </thead>
            <tbody>
              {recentIssues.map((issue, index) => (
                <tr key={issue.id} className="border-b">
                  <td className="px-4 py-2">{index+1}</td>
                  <td className="px-4 py-2">{issue.title}</td>
                  <td className="px-4 py-2">{issue.priority}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded-full text-sm font-medium ${statusColor(issue.status)}`}
                    >
                      {issue.status.replace("_", " ").toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-2">{issue.assignee?.name || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
