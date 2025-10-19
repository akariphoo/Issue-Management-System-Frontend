import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import IssueComments from "../common/Comment";

export default function IssueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const fetchIssue = async () => {
      try {
        const res = await api.get(`/show-issue/${id}`);
        setIssue(res.data.issue);
        setUserRole(res.data.userRole);
      } catch (err) {
        console.error(err);
        setError("Failed to load issue details");
      } finally {
        setLoading(false);
      }
    };
    fetchIssue();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this issue?")) return;
    try {
      await api.delete(`/delete-issue/${id}`);
      navigate("/issues");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Delete failed");
    }
  };


  // Status update handler
  const handleStatusChange = async (newStatus) => {
    if (!window.confirm(`Change status to ${newStatus}?`)) return;
    console.log(newStatus);
    try {
      const res = await api.put(`/update-status/${id}`, { status: newStatus });
      console.log(res.data.issue);
      setIssue(res.data.issue); // update UI instantly
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  if (loading)
    return (
      <Layout title="Issue Detail">
        <p>Loading...</p>
      </Layout>
    );

  if (error)
    return (
      <Layout title="Issue Detail">
        <p className="text-red-600">{error}</p>
      </Layout>
    );

  return (
    <Layout title={`Issue: ${issue.title}`}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Card */}
        <div className="bg-white shadow rounded-lg p-6 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">{issue.title}</h2>
            <p className="text-gray-600 mt-1">{issue.project?.name || "No Project"}</p>
          </div>

          {/* Role-based Actions */}
          <div className="flex space-x-2">
            {userRole === "admin" && (
              <>
                <Link
                  to={`/edit-issue/${issue.id}`}
                  className="bg-yellow-400 text-white px-4 py-2 rounded hover:bg-yellow-500"
                >
                  Edit
                </Link>
                <button
                  onClick={handleDelete}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  Delete
                </button>
              </>
            )}

            {(userRole === "admin" || userRole === "pm" || userRole === "teamlead") && (
              <Link
                to={`/edit-issue/${issue.id}`}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Assign
              </Link>
            )}

            {(userRole.includes("developer") || userRole === "teamlead" || userRole === "pm") && (
              <>
                <button
                  onClick={() => handleStatusChange("in_progress")}
                  className="bg-yellow-500 text-white px-3 py-1 rounded"
                >
                  Mark In Progress
                </button>
                <button
                  onClick={() => handleStatusChange("in_review")}
                  className="bg-purple-500 text-white px-3 py-1 rounded"
                >
                  Send to Review
                </button>
                <button
                  onClick={() => handleStatusChange("resolved")}
                  className="bg-green-500 text-white px-3 py-1 rounded"
                >
                  Resolve
                </button>
              </>
            )}

            <button
              onClick={() => navigate(-1)} // go back to previous page
              className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
            >
              Back
            </button>
          </div>
        </div>

        {/* Issue Info Card */}
        <div className="bg-white shadow rounded-lg p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Description</h3>
            <p className="text-gray-800">{issue.description || "-"}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Reporter</h3>
            <p className="text-gray-800">{issue.reporter?.name || "-"}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Assignee</h3>
            <p className="text-gray-800">{issue.assignee?.name || "-"}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Priority</h3>
            <span
              className={`px-3 py-1 rounded-full text-white ${issue.priority === "low"
                ? "bg-green-400"
                : issue.priority === "medium"
                  ? "bg-blue-400"
                  : issue.priority === "high"
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }`}
            >
              {issue.priority.toUpperCase()}
            </span>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Status</h3>
            <span
              className={`px-3 py-1 rounded-full text-white ${issue.status === "open"
                ? "bg-blue-500"
                : issue.status === "in_progress"
                  ? "bg-yellow-500"
                  : issue.status === "in_review"
                    ? "bg-purple-500"
                    : issue.status === "resolved"
                      ? "bg-green-500"
                      : "bg-gray-500"
                }`}
            >
              {issue.status.replace("_", " ").toUpperCase()}
            </span>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Start Date</h3>
            <p className="text-gray-800">{issue.start_date || "-"}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Due Date</h3>
            <p className="text-gray-800">{issue.due_date || "-"}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Resolved At</h3>
            <p className="text-gray-800">{issue.resolved_at || "-"}</p>
          </div>
        </div>

        {/* Comments - available to all except maybe admin-only view */}
        <IssueComments issueId={issue.id} />
      </div>
    </Layout>
  );
}
