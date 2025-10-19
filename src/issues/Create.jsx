import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function CreateIssue() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        priority: "medium",
        status: "open",
        project_id: "",
        assignee_id: "",
        start_date: "",
        due_date: "",
    });


    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const projectsRes = await api.get("/get-all-projects");
            const usersRes = await api.get("/get-all-users");
            setProjects(projectsRes.data.projects);
            setUsers(usersRes.data.users);
        };
        fetchData();
    }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const user = JSON.parse(localStorage.getItem("user")); // get current user

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                reporter_id: user.id, // add reporter_id
            };

            await api.post("/create-issue", payload);
            toast.success("Issue created successfully!");
            navigate(-1);
        } catch (err) {
            console.error(err.response?.data);
            if (err.response?.status === 422) {
                const errors = err.response.data.errors;
                toast.error(Object.values(errors)[0][0]);
            } else {
                toast.error("Something went wrong");
            }
        }
    };

    return (
        <Layout title="Create Issue">
            <div className="bg-white shadow rounded-lg p-6 max-w-2xl mx-auto">
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Title */}
                    <div>
                        <label className="block text-gray-700">Title</label>
                        <input
                            type="text"
                            name="title"
                            className="w-full px-3 py-2 border rounded-lg"
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-gray-700">Description</label>
                        <textarea
                            name="description"
                            className="w-full px-3 py-2 border rounded-lg"
                            value={formData.description}
                            onChange={handleChange}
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
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Reporter (read-only) */}
                    <div>
                        <label className="block text-gray-700">Reporter</label>
                        <select
                            name="reporter_id"
                            value={formData.reporter_id}
                            className="w-full px-3 py-2 border rounded-lg bg-gray-100 cursor-not-allowed"
                            disabled
                        >
                            {users.map((u) => (
                                <option key={u.id} value={u.id}>
                                    {u.name}
                                </option>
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
                                <option key={u.id} value={u.id}>
                                    {u.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Start and Due Date */}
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

                    {/* Submit */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                        >
                            Create Issue
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
