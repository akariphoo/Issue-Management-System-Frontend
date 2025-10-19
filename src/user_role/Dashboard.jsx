import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

export default function UserDashboard() {
    const [stats, setStats] = useState({});
    const [recentIssues, setRecentIssues] = useState([]);
    const user = JSON.parse(localStorage.getItem("user"));

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch stats depending on role
            const statsRes = await api.get("/user-dashboard-stats");
            const issuesRes = await api.get("/my-recent-issues");

            setStats(statsRes.data);
            setRecentIssues(issuesRes.data);
        } catch (error) {
            console.error("Dashboard load error", error);
        }
    };

    const statusColor = (status) => {
        switch (status) {
            case "open": return "bg-red-100 text-red-800";
            case "in_progress": return "bg-yellow-100 text-yellow-800";
            case "resolved": return "bg-green-100 text-green-800";
            case "in_review": return "bg-purple-100 text-purple-800";
            case "closed": return "bg-gray-100 text-gray-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    // Role-specific features
    const canAssign = ["pm", "teamlead"].includes(user.role);
    const canChangeStatus = ["pm", "teamlead", "senior-developer", "mid-developer", "junior-developer", "admin"].includes(user.role);

    return (
        <Layout title="Dashboard">
            {/* Welcome */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">
                    Welcome back, {user.name}! 👋
                </h1>
                <p className="text-gray-600">Here’s a summary of your issues.</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-500 text-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium">Open</h3>
                    <p className="mt-2 text-3xl font-bold">{stats.open || 0}</p>
                </div>
                <div className="bg-yellow-500 text-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium">In Progress</h3>
                    <p className="mt-2 text-3xl font-bold">{stats.in_progress || 0}</p>
                </div>
                <div className="bg-green-500 text-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium">Resolved</h3>
                    <p className="mt-2 text-3xl font-bold">{stats.resolved || 0}</p>
                </div>
                {/* Optional: PM/Teamlead can see total team issues */}
                {canAssign && (
                    <div className="bg-purple-500 text-white p-6 rounded-lg shadow">
                        <h3 className="text-lg font-medium">Team Issues</h3>
                        <p className="mt-2 text-3xl font-bold">{stats.team_issues || 0}</p>
                    </div>
                )}
            </div>

            {/* Recent Issues */}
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
                                {canAssign || canChangeStatus ? <th className="px-4 py-2">Actions</th> : null}
                            </tr>
                        </thead>
                        <tbody>
                            {recentIssues.length > 0 ? (
                                recentIssues.map((issue, index) => (
                                    <tr key={issue.id} className="border-b">
                                        <td className="px-4 py-2">{index + 1}</td>
                                        <td>
                                            <Link to={`/detail-issue/${issue.id}`} className="text-blue-600 hover:underline">
                                                {issue.title}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-2">{issue.priority}</td>
                                        <td className="px-4 py-2">
                                            <span
                                                className={`px-2 py-1 rounded-full text-sm font-medium ${statusColor(issue.status)}`}
                                            >
                                                {issue.status.replace("_", " ").toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2">{issue.assignee?.name || '-'}</td>
                                        {canAssign || canChangeStatus ? (
                                            <td className="px-4 py-2 space-x-2">
                                                {canAssign && (
                                                    <Link
                                                        to={`/edit-issue/${issue.id}`}
                                                        state={{ from: location.pathname }} // pass current page as "from"
                                                        className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500"
                                                    >
                                                        Assign
                                                    </Link>
                                                )}
                                                {canChangeStatus && (
                                                    <select
                                                        value={issue.status}
                                                        onChange={async (e) => {
                                                            const newStatus = e.target.value;
                                                            try {
                                                                await api.put(`/update-status/${issue.id}`, { status: newStatus });
                                                                toast.success("Status updated!");
                                                                fetchData(); // refresh dashboard data
                                                            } catch (err) {
                                                                toast.error("Failed to update status");
                                                            }
                                                        }}
                                                        className="border px-2 py-1 rounded"
                                                    >
                                                        <option value="open">Open</option>
                                                        <option value="in_progress">In Progress</option>
                                                        <option value="in_review">In Review</option>
                                                        <option value="resolved">Resolved</option>
                                                        <option value="closed">Closed</option>
                                                    </select>
                                                )}

                                            </td>
                                        ) : null}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center text-gray-500 py-4">
                                        No issues assigned yet 🎉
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
