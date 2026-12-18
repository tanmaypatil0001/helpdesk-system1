import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import TicketTable from "../components/TicketTable";
import { getUser } from "../utils/auth";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const user = getUser();

  useEffect(() => {
    api
      .get("/dashboard/admin")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Cannot load dashboard"));
  }, []);

  return (
    <Layout title="Admin Dashboard">
      <div className="welcome">
        <h2>Welcome, {user.name}</h2>
        <p>Here is what is happening in your helpdesk today.</p>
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
            <StatCard label="Closed Tickets" value={data.counts.closed} cls="closed" />
          </div>

          <div className="panel">
            <h3>Recent Tickets</h3>
            <TicketTable tickets={data.recent} />
          </div>

          <div className="panel">
            <h3>High Priority Tickets</h3>
            <TicketTable tickets={data.highPriority} />
          </div>
        </>
      )}
    </Layout>
  );
}
