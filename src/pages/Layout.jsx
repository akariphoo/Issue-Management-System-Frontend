import React from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function Layout({ title, children }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1 p-8 bg-gray-100">
        <Header title={title} />
        {children}
      </div>
    </div>
  );
}
