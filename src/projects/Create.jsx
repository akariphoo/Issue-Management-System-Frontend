import React, { useState, useEffect } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function CreateProject() {
    const navigate = useNavigate();
    const [teams, setTeams] = useState([]);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        team_id: "",
    });

    const [error, setError] = useState(null);

    useEffect(() => {
        // Load teams from backend
        const fetchTeams = async () => {
            try {
                const res = await api.get("/get-all-teams");
                setTeams(res.data.teams);
            } catch (err) {
                console.error("Error fetching projects", err);
            }
        };
        fetchTeams();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            await api.post("/create-project", formData);
            navigate("/projects");
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        }
    };

    return (
        <Layout title="Create Project">
            <div className="bg-white shadow rounded-lg p-6 max-w-lg mx-auto">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Create Project</h2>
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

                    {/* description */}
                    <div>
                        <label className="block text-gray-700">Description</label>
                        <textarea
                            name="description"
                            className="w-full px-3 py-2 border rounded-lg"
                            rows="4"
                            value={formData.description || ""}
                            onChange={handleChange}
                        />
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
                            Create
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
