import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const user = JSON.parse(localStorage.getItem("user"));

  const isAdmin = user?.role === "admin";
  const isPMOrLead = ["pm", "teamlead"].includes(user?.role);

  useEffect(() => {
    getAllProjects();
  }, []);

  const getAllProjects = async () => {
    try {
      const response = await api.get("get-all-projects");
      setProjects(response.data.projects);
    } catch (error) {
      console.log(error);
    }
  };

  const confirmDelete = (project) => {
    setSelectedProject(project);
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/delete-project/${selectedProject.id}`);
      setProjects(projects.filter((project) => project.id !== selectedProject.id));
      setShowModal(false);
      setSelectedProject(null);
    } catch (err) {
      console.error("Delete failed", err);
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <Layout title="Project List">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Projects</h2>
          {/* Show Create only for Admin */}
          {(isAdmin || isPMOrLead) && (
            <Link
              to={`/create-project`}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              + Create Project
            </Link>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Team</th>
                <th className="px-4 py-2 text-left">Description</th>
                {(isAdmin || isPMOrLead) && <th className="px-4 py-2 text-left">Action</th>}
              </tr>
            </thead>
            <tbody>
              {projects.map((project, index) => (
                <tr key={project.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2">{index + 1}</td>
                  <td>{project.name}</td>
                  <td>{project.team ? project.team.name : "-"}</td>
                  <td>{project.description}</td>
                  {(isAdmin || isPMOrLead) && (
                    <td className="px-4 py-2 flex space-x-2">
                      {/* Only Admin can edit/delete */}

                      <Link
                        to={`/edit-project/${project.id}`}
                        className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500"
                      >
                        Edit
                      </Link>
                      <button
                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                        onClick={() => confirmDelete(project)}
                      >
                        Delete
                      </button>

                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{selectedProject?.name}</span>?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
