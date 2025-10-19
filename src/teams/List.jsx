import React, { useEffect, useState } from "react";
import Layout from "../pages/Layout";
import api from "../services/api";
import { Link } from "react-router-dom";

export default function TeamList() {
  const [teams, setTeams] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);

  useEffect(() => {
    getAllTeams();
  }, []);

  const getAllTeams = async () => {
    try {
      const response = await api.get("get-all-teams");
      setTeams(response.data.teams);
    } catch (error) {
      console.log(error);
    }
  };

  // Open modal
  const confirmDelete = (team) => {
    setSelectedTeam(team);
    setShowModal(true);
  };

  // Delete user
  const handleDelete = async () => {
    try {
      await api.delete(`/delete-team/${selectedTeam.id}`);
      setTeams(teams.filter((team) => team.id !== selectedTeam.id));
      setShowModal(false);
      setSelectedTeam(null);
    } catch (err) {
      console.error("Delete failed", err);
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <Layout title="Team List">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Teams</h2>
          <Link
            to={`/create-team`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg 
              hover:bg-blue-700 transition-colors duration-200"
          >
            + Create Team
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Description</th>
                <th className="px-4 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((team, index) => (
                <tr key={team.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2">{index+1}</td>
                  <td className="px-4 py-2">{team.name}</td>
                  <td className="px-4 py-2">{team.description}</td>
                  <td className="px-4 py-2 flex space-x-2">
                    <Link
                      to={`/edit-team/${team.id}`}
                      className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500"
                    >
                      Edit
                    </Link>

                    <button
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                      onClick={() => confirmDelete(team)}
                    >
                      Delete
                    </button>
                  </td>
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
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Confirm Delete
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{selectedTeam?.name}</span>?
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
