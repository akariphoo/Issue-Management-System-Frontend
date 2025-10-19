import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import { useParams, useNavigate, useLocation } from "react-router-dom";

export default function EditIssue() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPage = location.state?.from || -1;

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    project_id: "",
    reporter_id: "",
    assignee_id: "",
    start_date: "",
    due_date: "",
    status: "open",
    priority: "medium",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch issue
        const issueRes = await api.get(`/show-issue/${id}`);
        const issue = issueRes.data.issue;

        // Fetch projects and users
        const [projRes, usersRes] = await Promise.all([
          api.get("/get-all-projects"),
          api.get("/get-all-users"),
        ]);

        setProjects(projRes.data.projects || []);
        setUsers(usersRes.data.users || []);

        // Set form data safely with defaults
        setFormData({
          title: issue.title || "",
          description: issue.description || "",
          project_id: issue.project_id || "",
          reporter_id: issue.reporter_id || "",
          assignee_id: issue.assignee_id || "",
          start_date: issue.start_date || "",
          due_date: issue.due_date || "",
          status: issue.status || "open",
          priority: issue.priority || "medium",
        });

        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to load data");
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api.put(`/update-issue/${id}`, formData);
      navigate(fromPage);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Update failed");
    }
  };

  if (loading) return <Layout title="Edit Issue"><p>Loading...</p></Layout>;

  return (
    <Layout title="Edit Issue">
      <div className="bg-white shadow rounded-lg p-6 max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Edit Issue</h2>
        {error && <p className="text-red-600 mb-2">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-gray-700">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-gray-700">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          {/* Project */}
          <div>
            <label className="block text-gray-700">Project</label>
            <select
              name="project_id"
              value={formData.project_id}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            >
              <option value="">Select project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Reporter (read-only) */}
          <div>
            <label className="block text-gray-700">Reporter</label>
            <select
              name="reporter_id"
              value={formData.reporter_id}
              disabled
              className="w-full px-3 py-2 border rounded-lg bg-gray-100 cursor-not-allowed"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          {/* Assignee */}
          <div>
            <label className="block text-gray-700">Assignee</label>
            <select
              name="assignee_id"
              value={formData.assignee_id}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="">Select assignee</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          {/* Dates */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-gray-700">Start Date</label>
              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
            <div className="flex-1">
              <label className="block text-gray-700">Due Date</label>
              <input
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-gray-700">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-gray-700">Priority</label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Update Issue
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
