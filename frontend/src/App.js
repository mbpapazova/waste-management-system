import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Layout from './components/Layout';
import Home from './pages/Home';

import Login from './Login';
import Dashboard from './Dashboard';
import Register from './Register';

import ContainersPage from './pages/ContainersPage';
import EventsPage from './pages/EventsPage';
import AddContainer from './pages/AddContainer';
import EditContainer from './pages/EditContainer';
import TrucksPage from './pages/TrucksPage';
import RoutesPage from './pages/RoutesPage';
import RouteDetailsPage from './pages/RouteDetailsPage';
import SubscribersPage from './pages/SubscribersPage';
import ViolationsPage from './pages/ViolationsPage';

import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';

import UsersPage from './pages/UsersPage';

// Main application component with routing
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Home />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="containers" element={<ContainersPage />} />
          <Route path="containers/new" element={<AddContainer />} />
          <Route path="containers/:id/edit" element={<EditContainer />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="trucks" element={<TrucksPage />} />
          <Route path="routes" element={<RoutesPage />} />
          <Route path="routes/:id" element={<RouteDetailsPage />} />
          <Route path="subscribers" element={<SubscribersPage />} />
          <Route path="violations" element={<ViolationsPage />} />

          <Route
            path="users"
            element={
              <AdminRoute>
                <UsersPage />
              </AdminRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
