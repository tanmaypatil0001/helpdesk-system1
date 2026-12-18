import { Routes, Route, Navigate } from "react-router-dom";
import { getUser, homeFor } from "./utils/auth";

import Login from "./pages/Login";
import Register from "./pages/Register";

import AdminDashboard from "./pages/AdminDashboard";
import AllTickets from "./pages/AllTickets";
import ManageUsers from "./pages/ManageUsers";
import Reports from "./pages/Reports";

import UserDashboard from "./pages/UserDashboard";
import CreateTicket from "./pages/CreateTicket";
import MyTickets from "./pages/MyTickets";

import AgentDashboard from "./pages/AgentDashboard";
import AssignedTickets from "./pages/AssignedTickets";

import TicketDetails from "./pages/TicketDetails";
import Profile from "./pages/Profile";

// Only lets the listed roles in. Everyone else goes to their own home page.
function RoleRoute({ roles, children }) {
  const token = localStorage.getItem("token");
  const user = getUser();
  if (!token) return <Navigate to="/" />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* admin */}
      <Route path="/admin/dashboard" element={<RoleRoute roles={["admin"]}><AdminDashboard /></RoleRoute>} />
      <Route path="/admin/tickets" element={<RoleRoute roles={["admin"]}><AllTickets /></RoleRoute>} />
      <Route path="/admin/users" element={<RoleRoute roles={["admin"]}><ManageUsers /></RoleRoute>} />
      <Route path="/admin/reports" element={<RoleRoute roles={["admin"]}><Reports /></RoleRoute>} />

      {/* user */}
      <Route path="/dashboard" element={<RoleRoute roles={["user"]}><UserDashboard /></RoleRoute>} />
      <Route path="/create-ticket" element={<RoleRoute roles={["user"]}><CreateTicket /></RoleRoute>} />
      <Route path="/my-tickets" element={<RoleRoute roles={["user"]}><MyTickets /></RoleRoute>} />

      {/* agent */}
      <Route path="/agent/dashboard" element={<RoleRoute roles={["agent"]}><AgentDashboard /></RoleRoute>} />
      <Route path="/agent/tickets" element={<RoleRoute roles={["agent"]}><AssignedTickets /></RoleRoute>} />

      {/* everyone who is logged in */}
      <Route path="/ticket/:id" element={<RoleRoute><TicketDetails /></RoleRoute>} />
      <Route path="/profile" element={<RoleRoute><Profile /></RoleRoute>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
