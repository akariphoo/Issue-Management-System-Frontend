import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import { format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { CSVLink } from "react-csv";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

export default function IssueReport() {
    const [issues, setIssues] = useState([]);
    const [filters, setFilters] = useState({ status: "", priority: "", project_id: "", from: "", to: "" });
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    const [page, setPage] = useState(1);
    const [perPage] = useState(10);

    useEffect(() => {
        fetchProjects();
        fetchReport();
    }, []);

    const fetchProjects = async () => {
        try {
            const res = await api.get("/get-all-projects");
            setProjects(res.data.projects);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchReport = async () => {
        setLoading(true);
        try {
            const res = await api.get("/issue-report", { params: filters });
            setIssues(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const exportToExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Issue Report");

        // Define columns with headers & widths
        worksheet.columns = [
            { header: "ID", key: "id", width: 8 },
            { header: "Title", key: "title", width: 30 },
            { header: "Status", key: "status", width: 15 },
            { header: "Priority", key: "priority", width: 15 },
            { header: "Project", key: "project", width: 20 },
            { header: "Team", key: "team", width: 20 },
            { header: "Assignee", key: "assignee", width: 20 },
            { header: "Created Date", key: "created_at", width: 15 },
        ];

        // Add data rows
        issues.forEach((i) => {
            worksheet.addRow({
                id: i.id,
                title: i.title,
                status: i.status,
                priority: i.priority,
                project: i.project?.name,
                team: i.project?.team?.name,
                assignee: i.assignee?.name,
                created_at: new Date(i.created_at).toLocaleDateString(),
            });
        });

        // Style header row
        worksheet.getRow(1).eachCell((cell) => {
            cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
            cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FF2563EB" }, // Blue header
            };
            cell.alignment = { vertical: "middle", horizontal: "center" };
        });

        // Save file
        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), "styled-issue-report.xlsx");
    };
    const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

    // Prepare chart data
    const statusData = ["open", "in_progress", "in_review", "resolved", "closed"].map((status) => ({
        status,
        count: issues.filter((i) => i.status === status).length,
    }));

    const priorityData = ["low", "medium", "high", "critical"].map((p) => ({
        priority: p,
        count: issues.filter((i) => i.priority === p).length,
    }));

    // Pagination
    const totalPages = Math.ceil(issues.length / perPage);
    const paginatedIssues = issues.slice((page - 1) * perPage, page * perPage);

    return (
        <Layout title="Issue Report">
            {/* Filters */}
            <div className="bg-white shadow rounded-lg p-6 mb-6">
                <h2 className="font-bold mb-4">Filters</h2>
                <div className="flex flex-wrap gap-4 items-end">
                    <select name="status" value={filters.status} onChange={handleChange} className="px-3 py-2 border rounded">
                        <option value="">All Status</option>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="in_review">In Review</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                    </select>

                    <select name="priority" value={filters.priority} onChange={handleChange} className="px-3 py-2 border rounded">
                        <option value="">All Priority</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                    </select>

                    <select name="project_id" value={filters.project_id} onChange={handleChange} className="px-3 py-2 border rounded">
                        <option value="">All Projects</option>
                        {projects.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>

                    <input type="date" name="from" value={filters.from} onChange={handleChange} className="px-3 py-2 border rounded" />
                    <input type="date" name="to" value={filters.to} onChange={handleChange} className="px-3 py-2 border rounded" />

                    <button onClick={fetchReport} className="bg-blue-600 text-white px-4 py-2 rounded">Search</button>
                    <button
                        onClick={() => {
                            setFilters({ status: "", priority: "", project_id: "", from: "", to: "" });
                            fetchReport();
                        }}
                        className="bg-gray-500 text-white px-4 py-2 rounded"
                    >
                        Clear
                    </button>
                    <button
                        onClick={exportToExcel}
                        className="bg-green-600 text-white px-4 py-2 rounded"
                    >
                        Export XLSX
                    </button>

                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="font-bold mb-4">Issues by Status</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={statusData}>
                            <XAxis dataKey="status" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" fill="#3b82f6" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="font-bold mb-4">Issues by Priority</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={priorityData}>
                            <XAxis dataKey="priority" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" fill="#f97316" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Issues Table */}
            <div className="bg-white shadow rounded-lg p-6 overflow-x-auto">
                <table className="min-w-full table-auto">
                    <thead className="bg-gray-100">
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Status</th>
                            <th>Priority</th>
                            <th>Project</th>
                            <th>Team</th>
                            <th>Assignee</th>
                            <th>Created At</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedIssues.map((i, index) => (
                            <tr key={i.id}>
                                <td>{index+1}</td>
                                <td>{i.title}</td>
                                <td>{i.status}</td>
                                <td>{i.priority}</td>
                                <td>{i.project?.name}</td>
                                <td>{i.project?.team?.name}</td>
                                <td>{i.assignee?.name}</td>
                                <td>{format(new Date(i.created_at), "yyyy-MM-dd")}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Pagination */}
                <div className="flex justify-center mt-4 space-x-2">
                    <button disabled={page === 1} onClick={() => setPage(page - 1)} className="px-3 py-1 border rounded">Prev</button>
                    {[...Array(totalPages)].map((_, idx) => (
                        <button key={idx} onClick={() => setPage(idx + 1)} className={`px-3 py-1 border rounded ${page === idx + 1 ? "bg-blue-500 text-white" : ""}`}>{idx + 1}</button>
                    ))}
                    <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="px-3 py-1 border rounded">Next</button>
                </div>
            </div>
        </Layout>
    );
}
