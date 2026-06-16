import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({ allowedRoles }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    // If not authenticated, redirect to login
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // If authenticated but role is not allowed, redirect to login (or home)
    return <Navigate to="/login" replace />;
  }

  // If authorized, render the child route layout
  return <Outlet />;
}

export default ProtectedRoute;
