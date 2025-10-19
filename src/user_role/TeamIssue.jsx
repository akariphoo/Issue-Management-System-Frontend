import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

export default function TeamIssues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchTeamIssues();
  }, []);

  const fetchTeamIssues = async () => {
    try {
      const res = await api.get("/team-issues"); // backend endpoint
      setIssues(res.data);
    } catch (err) {
      console.error("Failed to load team issues", err);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case "open": return "bg-red-100 text-red-800";
      case "in_progress": return "bg-yellow-100 text-yellow-800";
      case "in_review": return "bg-purple-100 text-purple-800";
      case "resolved": return "bg-green-100 text-green-800";
      case "closed": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleStatusChange = async (issueId, status) => {
    try {
      await api.put(`/update-status/${issueId}`, { status });
      toast.success("Status updated!");
      fetchTeamIssues();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  if (loading) {
    return (
      <Layout title="Team Issues">
        <p className="text-center mt-10 text-gray-500">Loading team issues...</p>
      </Layout>
    );
  }

  return (
    <Layout title="Team Issues">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Team Issues</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Title</th>
                <th className="px-4 py-2 text-left">Assignee</th>
                <th className="px-4 py-2 text-left">Priority</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Project</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {issues.length > 0 ? (
                issues.map((issue, index) => (
                  <tr key={issue.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-2">{index + 1}</td>
                    <td>{issue.title}</td>
                    <td>{issue.assignee?.name || "-"}</td>
                    <td>{issue.priority}</td>
                    <td>
                      <select
                        value={issue.status}
                        onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                        className={`border px-2 py-1 rounded ${statusColor(issue.status)}`}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="in_review">In Review</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td>{issue.project?.name || "-"}</td>
                    <td className="flex gap-2">
                      <Link
                        to={`/detail-issue/${issue.id}`}
                        className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
                      >
                        Detail
                      </Link>
                      <Link
                        to={`/edit-issue/${issue.id}`}
                        className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center text-gray-500 py-4">
                    No issues for your team 🎉
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
