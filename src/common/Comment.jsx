import React, { useState, useEffect } from "react";
import api from "../services/api";

export default function IssueComments({ issueId }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    const res = await api.get(`/issues/${issueId}/comments`);
    setComments(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const res = await api.post(`/issues/${issueId}/comments`, { content: newComment });
    setComments([res.data, ...comments]);
    setNewComment("");
  };

  return (
    <div className="mt-6">
      <h3 className="text-lg font-bold mb-2">Comments</h3>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="flex-1 border rounded px-3 py-2"
          placeholder="Write a comment..."
        />
        <button className="bg-blue-600 text-white px-4 rounded">Post</button>
      </form>

      <div className="space-y-3">
        {comments.map((c) => (
          <div key={c.id} className="p-3 bg-gray-100 rounded">
            <p className="font-medium">{c.user.name}</p>
            <p className="text-gray-700">{c.content}</p>
            <p className="text-xs text-gray-500">{new Date(c.created_at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
