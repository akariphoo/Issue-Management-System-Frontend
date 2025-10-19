import React, { useState, useEffect } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import { useNavigate, useParams } from "react-router-dom";

export default function EditUser() {
    const navigate = useNavigate();
    const { id } = useParams(); // get user id from URL
    const [teams, setTeams] = useState([]);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        role: "",
        team_id: "",
    });
    const [error, setError] = useState(null);

    // Load user data and teams
    useEffect(() => {
        const fetchData = async () => {
            try {
                const userRes = await api.get(`/show-user/${id}`);
                const teamsRes = await api.get("/get-all-teams");
                setFormData({
                    name: userRes.data.name,
                    email: userRes.data.email,
                    role: userRes.data.role.toLowerCase(),
                    team_id: userRes.data.team_id,
                });
                setTeams(teamsRes.data.teams);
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
            await api.put(`/update-user/${id}`, formData); // Update user
            navigate("/users"); // go back to user list
        } catch (err) {
            setError(err.response?.data?.message || "Update failed");
        }
    };

    return (
        <Layout title="Edit User">
            <div className="bg-white shadow rounded-lg p-6 max-w-lg mx-auto">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Edit User</h2>
                {error && <p className="text-red-600 mb-2">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div>
                        <label className="block text-gray-700">Name</label>
                        <input
                            type="text"
                            name="name"
                            className="w-full px-3 py-2 border rounded-lg"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-gray-700">Email</label>
                        <input
                            type="email"
                            name="email"
                            className="w-full px-3 py-2 border rounded-lg"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-gray-700">Password</label>
                        <input
                            type="password"
                            name="password"
                            className="w-full px-3 py-2 border rounded-lg"
                            value={formData.password || ""}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Role */}
                    <div>
                        <label className="block text-gray-700">Role</label>
                        <select
                            name="role"
                            className="w-full px-3 py-2 border rounded-lg"
                            value={formData.role}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select role</option>
                            <option value="admin">Admin</option>
                            <option value="pm">Project Manager</option>
                            <option value="teamlead">Team Lead</option>
                            <option value="senior-developer">Senior Developer</option>
                            <option value="mid-developer">Mid Developer</option>
                            <option value="junior-developer">Junior Developer</option>
                            <option value="support">Support</option>
                        </select>
                    </div>

                    {/* Team */}
                    <div>
                        <label className="block text-gray-700">Team</label>
                        <select
                            name="team_id"
                            className="w-full px-3 py-2 border rounded-lg"
                            value={formData.team_id}
                            onChange={handleChange}
                        >
                            <option value="">Select team</option>
                            {teams.map((team) => (
                                <option key={team.id} value={team.id}>
                                    {team.name}
                                </option>
                            ))}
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
