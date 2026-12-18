import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import TicketTable from "../components/TicketTable";
import { getUser } from "../utils/auth";

export default function UserDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const user = getUser();

  useEffect(() => {
    api
      .get("/dashboard/user")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Cannot load dashboard"));
  }, []);

  return (
    <Layout title="Dashboard">
      <div className="welcome">
        <h2>Welcome, {user.name}</h2>
        <p>Raise a ticket and track its progress here.</p>
      </div>

      <div className="btn-row" style={{ marginBottom: 24 }}>
        <Link className="btn primary" to="/create-ticket">Create New Ticket</Link>
        <Link className="btn" to="/my-tickets">View My Tickets</Link>
      </div>

      {error && <div className="alert error">{error}</div>}
      {!data && !error && <p className="empty">Loading...</p>}

      {data && (
        <>
          <div className="stats-grid">
            <StatCard label="Total Tickets" value={data.counts.total} />
            <StatCard label="Open Tickets" value={data.counts.open} cls="open" />
            <StatCard label="In Progress Tickets" value={data.counts.inProgress} cls="progress" />
            <StatCard label="Resolved Tickets" value={data.counts.resolved} cls="resolved" />
          </div>

          <div className="panel">
            <h3>Recent Tickets</h3>
            <TicketTable tickets={data.recent} showUser={false} />
          </div>
        </>
      )}
    </Layout>
  );
}
