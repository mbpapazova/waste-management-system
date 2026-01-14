import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// A component that protects routes that require authentication
export default function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  const location = useLocation();
  
  // If no token is found, redirect to login page
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
