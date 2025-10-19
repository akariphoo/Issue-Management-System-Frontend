import React, { useState } from "react";
import api, { setAuthToken } from "../services/api";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await api.post("/login", { email, password });
      const { token, user } = res.data;

      // save auth
      localStorage.setItem("auth_token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setAuthToken(token);

      toast.success(`Welcome back, ${user.name}!`);

      // navigate based on role
      switch (user.role) {
        case "admin":
          nav("/dashboard"); // admin dashboard
          break;
        case "pm":
        case "teamlead":
        case "senior-developer":
        case "mid-developer":
        case "junior-developer":
        case "support":
          nav("/user-dashboard"); // user/developer dashboard
          break;
        default:
          nav("/user-dashboard"); // fallback
      }
    } catch (err) {
      console.error(err.response?.data || err.message);
      toast.error("Invalid email or password");
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Login to Your Account
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 
                rounded-lg shadow-sm placeholder-gray-400 focus:outline-none 
                focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 
                rounded-lg shadow-sm placeholder-gray-400 focus:outline-none 
                focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg
              hover:bg-blue-700 transition-colors duration-200 font-medium"
          >
            Login
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Don’t have an account?{" "}
          <a href="/register" className="text-blue-600 hover:underline">
            Register
          </a>
        </p>
      </div>
    </div>
  );
}
