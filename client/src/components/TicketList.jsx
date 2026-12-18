import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { StatusBadge, PriorityBadge } from "./Badges";
import { formatDate } from "../utils/format";

const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
const PRIORITIES = ["Low", "Medium", "High"];
const CATEGORIES = ["Hardware", "Software", "Network", "Account", "Other"];

// One list used by three screens:
//   mode="admin" -> All Tickets   (view + assign agent)
//   mode="user"  -> My Tickets    (view)
//   mode="agent" -> Assigned Tickets (accept + update status + view)
export default function TicketList({ mode, endpoint }) {
  const isAdmin = mode === "admin";
  const isAgent = mode === "agent";
  const isUser = mode === "user";

  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({ search: "", status: "", priority: "", category: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [agents, setAgents] = useState([]);
  const [assigning, setAssigning] = useState(null);
  const [agentId, setAgentId] = useState("");
  const [statusEdit, setStatusEdit] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const navigate = useNavigate();

  const load = useCallback(
    async (f) => {
      setLoading(true);
      try {
        const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
        const { data } = await api.get(endpoint, { params });
        setTickets(data);
        setError("");
      } catch (err) {
        setError(err.response?.data?.message || "Cannot load tickets");
      } finally {
        setLoading(false);
      }
    },
    [endpoint]
  );

  // reload when a filter changes (small delay so typing in search is smooth)
  useEffect(() => {
    const t = setTimeout(() => load(filters), 300);
    return () => clearTimeout(t);
  }, [filters, load]);

  useEffect(() => {
    if (isAdmin) api.get("/users/agents").then((r) => setAgents(r.data)).catch(() => {});
  }, [isAdmin]);

  const setFilter = (name) => (e) => setFilters({ ...filters, [name]: e.target.value });

  const run = async (request, okMessage) => {
    setError("");
    setNotice("");
    try {
      await request();
      setNotice(okMessage);
      setAssigning(null);
      setStatusEdit(null);
      load(filters);
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const openAssign = (t) => {
    setAssigning(t);
    setAgentId(t.assignedTo?._id || "");
  };

  const openStatus = (t) => {
    setStatusEdit(t);
    setNewStatus(t.status);
  };

  const showUser = !isUser;
  const showAgent = !isAgent;

  return (
    <div className="panel">
      <div className="toolbar">
        <input
          className="input grow"
          placeholder={isUser ? "Search by ticket ID or title" : "Search by ticket ID, title or user name"}
          value={filters.search}
          onChange={setFilter("search")}
        />
        <select className="select" value={filters.status} onChange={setFilter("status")}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        {!isAgent && (
          <select className="select" value={filters.priority} onChange={setFilter("priority")}>
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        )}
        {isAdmin && (
          <select className="select" value={filters.category} onChange={setFilter("category")}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        )}
      </div>

      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert success">{notice}</div>}

      {loading ? (
        <p className="empty">Loading...</p>
      ) : tickets.length === 0 ? (
        <p className="empty">No tickets found.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Title</th>
                {showUser && <th>User Name</th>}
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                {showAgent && <th>Assigned Agent</th>}
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t._id}>
                  <td className="ticket-code">{t.ticketId || "-"}</td>
                  <td>{t.title}</td>
                  {showUser && <td>{t.createdBy?.name || "-"}</td>}
                  <td>{t.category}</td>
                  <td><PriorityBadge value={t.priority} /></td>
                  <td><StatusBadge value={t.status} /></td>
                  {showAgent && <td>{t.assignedTo?.name || "Unassigned"}</td>}
                  <td>{formatDate(t.createdAt)}</td>
                  <td>
                    <div className="actions">
                      {isAgent && t.status === "Open" && (
                        <button
                          className="btn success small"
                          onClick={() => run(() => api.put(`/tickets/${t._id}/accept`), "Ticket accepted")}
                        >
                          Accept Ticket
                        </button>
                      )}
                      {isAgent && (
                        <button className="btn small" onClick={() => openStatus(t)}>Update Status</button>
                      )}
                      {isAdmin && (
                        <button className="btn small" onClick={() => openAssign(t)}>Assign Agent</button>
                      )}
                      <button className="btn primary small" onClick={() => navigate(`/ticket/${t._id}`)}>
                        View Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {assigning && (
        <div className="modal-backdrop" onClick={() => setAssigning(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Assign Agent</h3>
            <p className="sub">{assigning.ticketId}: {assigning.title}</p>
            <div className="form-group">
              <select className="select" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
                <option value="">Unassigned</option>
                {agents.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
              </select>
              {agents.length === 0 && (
                <p className="hint">No agents yet. Make a user an agent in Users &amp; Agents first.</p>
              )}
            </div>
            <div className="btn-row">
              <button
                className="btn primary"
                onClick={() => run(() => api.put(`/tickets/${assigning._id}/assign`, { agentId }), "Agent assigned")}
              >
                Save
              </button>
              <button className="btn" onClick={() => setAssigning(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {statusEdit && (
        <div className="modal-backdrop" onClick={() => setStatusEdit(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Update Status</h3>
            <p className="sub">{statusEdit.ticketId}: {statusEdit.title}</p>
            <div className="form-group">
              <select className="select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="btn-row">
              <button
                className="btn primary"
                onClick={() => run(() => api.put(`/tickets/${statusEdit._id}/status`, { status: newStatus }), "Status updated")}
              >
                Save
              </button>
              <button className="btn" onClick={() => setStatusEdit(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
