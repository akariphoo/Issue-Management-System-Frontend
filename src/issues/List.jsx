import React, { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../pages/Layout";
import { Link } from "react-router-dom";

export default function IssueList() {
    const [issues, setIssues] = useState([]);
    const [deleteId, setDeleteId] = useState(null); // store id to delete
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        getAll();
    }, []);

    const getAll = async () => {
        try {
            const res = await api.get("/get-all-issues");
            setIssues(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const confirmDelete = (id) => {
        setDeleteId(id);
        setShowModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/delete-issue/${deleteId}`);
            setIssues(issues.filter((i) => i.id !== deleteId));
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || "Delete failed");
        } finally {
            setShowModal(false);
            setDeleteId(null);
        }
    };

    const statusColor = (status) => {
        switch (status) {
            case "open": return "bg-blue-100 text-blue-800";
            case "in_progress": return "bg-yellow-100 text-yellow-800";
            case "in_review": return "bg-purple-100 text-purple-800";
            case "resolved": return "bg-green-100 text-green-800";
            case "closed": return "bg-gray-100 text-gray-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    const priorityColor = (priority) => {
        switch (priority) {
            case "low": return "bg-green-100 text-green-800";
            case "medium": return "bg-blue-100 text-blue-800";
            case "high": return "bg-yellow-100 text-yellow-800";
            case "critical": return "bg-red-100 text-red-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <Layout title="Issues">
            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-800">Issues</h2>
                    <Link
                        to="/create-issue"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                    >
                        + New Issue
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">#</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Title</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Project</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Assignee</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Status</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Priority</th>
                                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {issues.map((issue, index) => (
                                <tr key={issue.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-2 text-sm">{index + 1}</td>
                                    <td className="px-4 py-2 text-sm">{issue.title}</td>
                                    <td className="px-4 py-2 text-sm">{issue.project?.name}</td>
                                    <td className="px-4 py-2 text-sm">{issue.assignee?.name || '-'}</td>
                                    <td className="px-4 py-2 text-sm">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColor(issue.status)}`}>
                                            {issue.status.replace("_", " ")}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2 text-sm">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${priorityColor(issue.priority)}`}>
                                            {issue.priority}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2 flex space-x-2">
                                        <Link
                                            to={`/detail-issue/${issue.id}`}
                                            className="bg-green-400 text-white px-3 py-1 rounded hover:bg-green-500"
                                        >
                                            Detail
                                        </Link>
                                        <Link
                                            to={`/edit-issue/${issue.id}`}
                                            className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500"
                                        >
                                            Edit
                                        </Link>
                                        <button
                                            onClick={() => confirmDelete(issue.id)}
                                            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 w-96">
                            <h3 className="text-lg font-bold mb-4">Confirm Delete</h3>
                            <p className="mb-4">Are you sure you want to delete this issue?</p>
                            <div className="flex justify-end space-x-2">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
