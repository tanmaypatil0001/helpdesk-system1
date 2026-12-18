import { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import Layout from "../components/Layout";
import { RoleBadge, AccountBadge } from "../components/Badges";
import { formatDate } from "../utils/format";

export default function ManageUsers() {
  const [tab, setTab] = useState("user");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [details, setDetails] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/users", { params: { role: tab, search: search || undefined } });
      setUsers(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot load users");
    } finally {
      setLoading(false);
    }
  }, [tab, search]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const run = async (request, okMessage) => {
    setError("");
    setNotice("");
    try {
      await request();
      setNotice(okMessage);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const viewDetails = async (id) => {
    try {
      const { data } = await api.get(`/users/${id}`);
      setDetails(data);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot load details");
    }
  };

  return (
    <Layout title="Manage Users & Agents">
      <div className="tabs">
        <button className={`tab ${tab === "user" ? "active" : ""}`} onClick={() => setTab("user")}>User List</button>
        <button className={`tab ${tab === "agent" ? "active" : ""}`} onClick={() => setTab("agent")}>Agent List</button>
      </div>

      <div className="panel">
        <div className="toolbar">
          <input className="input grow" placeholder="Search by name or email" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>

        {error && <div className="alert error">{error}</div>}
        {notice && <div className="alert success">{notice}</div>}

        {loading ? (
          <p className="empty">Loading...</p>
        ) : users.length === 0 ? (
          <p className="empty">{tab === "agent" ? "No agents yet. Use Make Agent on a user." : "No users found."}</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email Address</th>
                  <th>Role</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const active = u.status !== "inactive";
                  return (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td><RoleBadge value={u.role} /></td>
                      <td><AccountBadge value={u.status} /></td>
                      <td>
                        <div className="actions">
                          <button className="btn small" onClick={() => viewDetails(u._id)}>View Details</button>
                          <button className={`btn small ${active ? "danger-soft" : "success"}`}
                            onClick={() => run(() => api.put(`/users/${u._id}/status`, { status: active ? "inactive" : "active" }),
                              active ? "Account deactivated" : "Account activated")}>
                            {active ? "Deactivate" : "Activate"}
                          </button>
                          {u.role === "user" ? (
                            <button className="btn primary small"
                              onClick={() => run(() => api.put(`/users/${u._id}/role`, { role: "agent" }), `${u.name} is now an agent`)}>
                              Make Agent
                            </button>
                          ) : (
                            <button className="btn small"
                              onClick={() => run(() => api.put(`/users/${u._id}/role`, { role: "user" }), `${u.name} is now a user`)}>
                              Make User
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {details && (
        <div className="modal-backdrop" onClick={() => setDetails(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="profile-top" style={{ marginBottom: 12 }}>
              <div className="avatar large" style={{ width: 64, height: 64, fontSize: 24 }}>
                {details.user.profilePicture ? <img src={details.user.profilePicture} alt="" /> : details.user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style={{ margin: 0 }}>{details.user.name}</h3>
                <RoleBadge value={details.user.role} /> <AccountBadge value={details.user.status} />
              </div>
            </div>
            <div className="detail-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div className="detail-item"><div className="k">Email</div><div className="v">{details.user.email}</div></div>
              <div className="detail-item"><div className="k">Phone</div><div className="v">{details.user.phone || "-"}</div></div>
              <div className="detail-item"><div className="k">Joined</div><div className="v">{formatDate(details.user.createdAt)}</div></div>
              <div className="detail-item"><div className="k">Tickets raised</div><div className="v">{details.stats.created}</div></div>
              {details.user.role === "agent" && (
                <>
                  <div className="detail-item"><div className="k">Tickets assigned</div><div className="v">{details.stats.assigned}</div></div>
                  <div className="detail-item"><div className="k">Tickets resolved</div><div className="v">{details.stats.resolved}</div></div>
                </>
              )}
            </div>
            <div className="btn-row" style={{ marginTop: 20 }}>
              <button className="btn" onClick={() => setDetails(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
