import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";

import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Board from "./pages/Board";
import Team from "./pages/Team";
import Profile from "./pages/Profile";

function App() {
  return (
    <Routes>

      {/* Public */}

      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      {/* Protected */}

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/board" element={<Board />} />

        <Route path="/team" element={<Team />} />

        <Route path="/profile" element={<Profile />} />
      </Route>

    </Routes>
  );
}

export default App;