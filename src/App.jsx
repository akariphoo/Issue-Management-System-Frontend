import React, { useEffect } from 'react';
import { setAuthToken } from './services/api';
import { Navigate, Route, Router, Routes } from 'react-router-dom';
import Login from './pages/Login';
import { Toaster } from 'react-hot-toast';
import AdminDashboard from './pages/Dashboard';
import UserList from './users/List';
import UserCreate from './users/Create';
import UserEdit from './users/Edit';
import TeamList from './teams/List';
import TeamCreate from './teams/Create';
import TeamEdit from './teams/Edit';
import ProjectList from './projects/List';
import CreateProject from './projects/Create';
import EditProject from './projects/Edit';
import ProjectUserList from './project_users/List';
import CreateProjectUser from './project_users/Create';
import EditProjectUser from './project_users/Edit';
import IssueList from './issues/List';
import CreateIssue from './issues/Create';
import EditIssue from './issues/Edit';
import DetailIssue from './issues/Detail';
import UserDashboard from './user_role/Dashboard';
import IssueDetail from './issues/Detail';
import MyIssues from './user_role/MyIssue';
import TeamIssues from './user_role/TeamIssue';
import IssueReport from './reports/IssueReport';

function App() {
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) setAuthToken(token);
  }, []);

  return (
    <>
      <Routes>
        {/* Public Route */}
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<AdminDashboard />} />

        {/* user routes */}
        <Route path="/users" element={<UserList />} />
        <Route path="/create-user" element={<UserCreate />} />
        <Route path="/edit-user/:id" element={<UserEdit />} />

        {/* team routes */}
        <Route path="/teams" element={<TeamList />} />
        <Route path="/create-team" element={<TeamCreate />} />
        <Route path="/edit-team/:id" element={<TeamEdit />} />

        {/* projects routes */}
        <Route path="/projects" element={<ProjectList />} />
        <Route path="/create-project" element={<CreateProject />} />
        <Route path="/edit-project/:id" element={<EditProject />} />

        {/* project users routes */}
        <Route path="/project-users" element={<ProjectUserList />} />
        <Route path="/create-project-user" element={<CreateProjectUser />} />
        <Route path="/edit-project-user/:id" element={<EditProjectUser />} />

        {/* issues routes */}
        <Route path="/issues" element={<IssueList />} />
        <Route path="/create-issue" element={<CreateIssue />} />
        <Route path="/edit-issue/:id" element={<EditIssue />} />
        <Route path="/detail-issue/:id" element={<DetailIssue />} />

        {/* for user role */}
        <Route path="/user-dashboard" element={<UserDashboard />} />
        <Route path="/my-issues" element={<MyIssues />} />
        <Route path="/team-issues" element={<TeamIssues />} />

        {/* for reporting */}
        <Route path="/issue-report" element={<IssueReport />} />


        {/* <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} /> */}
      </Routes>
      <Toaster position="top-right" reverseOrder={false} />
    </>
  );
}

export default App;
