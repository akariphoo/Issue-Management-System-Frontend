import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import { useNavigate, useParams } from "react-router-dom";

export default function EditProjectUser() {
  const navigate = useNavigate();
  const { id } = useParams(); // get id from URL
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    project_id: "",
    user_id: "",
    start_date: "",
    end_date: "",
    status: "delegated",
  });
  const [error, setError] = useState(null);

  // Load assignment + projects + users
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assignmentRes, projectsRes, usersRes] = await Promise.all([
          api.get(`/show-project-user/${id}`),
          api.get("/get-all-projects"),
          api.get("/get-all-users"),
        ]);

        setFormData({
          project_id: assignmentRes.data.project_id,
          user_id: assignmentRes.data.user_id,
          start_date: assignmentRes.data.start_date || "",
          end_date: assignmentRes.data.end_date || "",
          status: assignmentRes.data.status,
        });

        setProjects(projectsRes.data.projects);
        setUsers(usersRes.data.users);
      } catch (err) {
        console.error("Error fetching data", err);
        setError("Failed to load data");
      }
    };

    fetchData();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      await api.put(`/update-project-user/${id}`, formData);
      navigate("/project-users");
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <Layout title="Edit Assignment">
      <div className="bg-white shadow rounded-lg p-6 max-w-lg mx-auto">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Edit Project User</h2>
        {error && <p className="text-red-600 mb-2">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* User */}
          <div>
            <label className="block text-gray-700">User</label>
            <select
              name="user_id"
              value={formData.user_id}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            >
              <option value="">Select user</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          {/* Dates */}
          <div>
            <label className="block text-gray-700">Start Date</label>
            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-gray-700">End Date</label>
            <input
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-gray-700">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            >
              <option value="delegated">Delegated</option>
              <option value="partial">Partial</option>
            </select>
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Update
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
