import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import TicketTable from "../components/TicketTable";
import { getUser } from "../utils/auth";

export default function AgentDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const user = getUser();

  useEffect(() => {
    api
      .get("/dashboard/agent")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Cannot load dashboard"));
  }, []);

  return (
    <Layout title="Agent Dashboard">
      <div className="welcome">
        <h2>Welcome, {user.name}</h2>
        <p>These are the tickets assigned to you.</p>
      </div>

      <div className="btn-row" style={{ marginBottom: 24 }}>
        <Link className="btn primary" to="/agent/tickets">View Assigned Tickets</Link>
      </div>

      {error && <div className="alert error">{error}</div>}
      {!data && !error && <p className="empty">Loading...</p>}

      {data && (
        <>
          <div className="stats-grid">
            <StatCard label="Total Assigned Tickets" value={data.counts.total} />
            <StatCard label="Open Tickets" value={data.counts.open} cls="open" />
            <StatCard label="In Progress Tickets" value={data.counts.inProgress} cls="progress" />
            <StatCard label="Resolved Tickets" value={data.counts.resolved} cls="resolved" />
          </div>

          <div className="panel">
            <h3>Recent Assigned Tickets</h3>
            <TicketTable tickets={data.recent} showAgent={false} />
          </div>
        </>
      )}
    </Layout>
  );
}
