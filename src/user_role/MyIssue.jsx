import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

export default function MyIssues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const res = await api.get("/my-issues");
      setIssues(res.data);
    } catch (err) {
      console.error("Failed to load my issues", err);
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

  const canChangeStatus = [
    "pm",
    "teamlead",
    "senior-developer",
    "mid-developer",
    "junior-developer",
    "admin",
  ].includes(user.role);

  if (loading) {
    return (
      <Layout title="My Issues">
        <p className="text-center mt-10 text-gray-500">Loading your issues...</p>
      </Layout>
    );
  }

  return (
    <Layout title="My Issues">
      {/* Header with Create Button */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">My Assigned Issues</h2>
        <Link
          to="/create-issue"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Create Issue
        </Link>
      </div>

      {/* My Issues Table */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Title</th>
                <th className="px-4 py-2 text-left">Priority</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Project</th>
                {canChangeStatus && <th className="px-4 py-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {issues.length > 0 ? (
                issues.map((issue, index) => (
                  <tr key={issue.id} className="border-b">
                    <td className="px-4 py-2">{index + 1}</td>
                    <td>{issue.title}</td>
                    <td>{issue.priority}</td>
                    <td>
                      <select
                        value={issue.status}
                        onChange={async (e) => {
                          const newStatus = e.target.value;
                          try {
                            await api.put(`/update-status/${issue.id}`, { status: newStatus });
                            toast.success("Status updated!");
                            fetchIssues(); // refresh issues after update
                          } catch (err) {
                            toast.error("Failed to update status");
                          }
                        }}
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
                    <td className="space-x-2">
                      {/* Detail button - all users can see */}
                      <Link
                        to={`/detail-issue/${issue.id}`}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                      >
                        Detail
                      </Link>

                      {/* Edit button - only users who can change status */}
                      {canChangeStatus && (
                        <Link
                          to={`/edit-issue/${issue.id}`}
                          className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500"
                        >
                          Edit
                        </Link>
                      )}
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={canChangeStatus ? 6 : 5} className="text-center text-gray-500 py-4">
                    No issues assigned to you 🎉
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
