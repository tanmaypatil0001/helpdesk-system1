import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { FILE_URL } from "../services/api";
import Layout from "../components/Layout";
import { StatusBadge, PriorityBadge, RoleBadge } from "../components/Badges";
import { getUser } from "../utils/auth";
import { formatDateTime } from "../utils/format";

const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];

export default function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getUser();

  const [ticket, setTicket] = useState(null);
  const [agents, setAgents] = useState([]);
  const [status, setStatus] = useState("");
  const [agentId, setAgentId] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const apply = (t) => {
    setTicket(t);
    setStatus(t.status);
    setAgentId(t.assignedTo?._id || "");
  };

  useEffect(() => {
    api.get(`/tickets/${id}`)
      .then((res) => apply(res.data))
      .catch((err) => setError(err.response?.data?.message || "Cannot load ticket"));
    if (user.role === "admin") {
      api.get("/users/agents").then((res) => setAgents(res.data)).catch(() => {});
    }
  }, [id]);

  const run = async (request, okMessage, after) => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const { data } = await request();
      apply(data);
      setNotice(okMessage);
      if (after) after();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const isAdmin = user.role === "admin";
  const isMyTicket = user.role === "agent" && ticket?.assignedTo?._id === user.id;
  const canUpdate = isAdmin || isMyTicket;

  return (
    <Layout title="Ticket Details">
      <div className="btn-row" style={{ marginBottom: 16 }}>
        <button className="btn" onClick={() => navigate(-1)}>Back</button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert success">{notice}</div>}
      {!ticket && !error && <p className="empty">Loading...</p>}

      {ticket && (
        <>
          <div className="panel">
            <div className="detail-grid">
              <div className="detail-item"><div className="k">Ticket ID</div><div className="v ticket-code">{ticket.ticketId || "-"}</div></div>
              <div className="detail-item"><div className="k">Ticket Title</div><div className="v">{ticket.title}</div></div>
              <div className="detail-item"><div className="k">Category</div><div className="v">{ticket.category}</div></div>
              <div className="detail-item"><div className="k">Priority</div><div className="v"><PriorityBadge value={ticket.priority} /></div></div>
              <div className="detail-item"><div className="k">Status</div><div className="v"><StatusBadge value={ticket.status} /></div></div>
              <div className="detail-item"><div className="k">Created By</div><div className="v">{ticket.createdBy?.name}<br /><small>{ticket.createdBy?.email}</small></div></div>
              <div className="detail-item"><div className="k">Assigned Agent</div><div className="v">{ticket.assignedTo?.name || "Unassigned"}</div></div>
              <div className="detail-item"><div className="k">Created Date</div><div className="v">{formatDateTime(ticket.createdAt)}</div></div>
              {ticket.resolvedAt && (
                <div className="detail-item"><div className="k">Resolved Date</div><div className="v">{formatDateTime(ticket.resolvedAt)}</div></div>
              )}
              <div className="detail-item full"><div className="k">Description</div><div className="v description">{ticket.description}</div></div>
              {ticket.attachment?.filename && (
                <div className="detail-item full">
                  <div className="k">Attachment</div>
                  <div className="v">
                    <a className="link" href={`${FILE_URL}/${ticket.attachment.filename}`} target="_blank" rel="noreferrer">
                      {ticket.attachment.originalName}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {canUpdate && (
            <div className="panel">
              <h3>Manage Ticket</h3>
              <div className="update-row">
                <span className="label">Update Status</span>
                <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button className="btn primary" disabled={busy || status === ticket.status}
                  onClick={() => run(() => api.put(`/tickets/${id}/status`, { status }), "Status updated")}>
                  Update Status
                </button>
              </div>

              {isAdmin && (
                <div className="update-row">
                  <span className="label">Assign Agent</span>
                  <select className="select" value={agentId} onChange={(e) => setAgentId(e.target.value)}>
                    <option value="">Unassigned</option>
                    {agents.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
                  </select>
                  <button className="btn primary" disabled={busy || agentId === (ticket.assignedTo?._id || "")}
                    onClick={() => run(() => api.put(`/tickets/${id}/assign`, { agentId }), "Agent updated")}>
                    Assign Agent
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="panel">
            <h3>Comments ({ticket.comments.length})</h3>
            {ticket.comments.length === 0 && <p className="empty">No comments yet.</p>}
            {ticket.comments.map((c) => (
              <div className="comment" key={c._id}>
                <div className="meta">
                  <strong>{c.user?.name || "Deleted user"}</strong>
                  {c.user?.role && <RoleBadge value={c.user.role} />}
                  <span>{formatDateTime(c.createdAt)}</span>
                </div>
                <p>{c.text}</p>
              </div>
            ))}

            <div className="form-group" style={{ marginTop: 16 }}>
              <textarea className="textarea" placeholder="Write a comment" value={comment}
                onChange={(e) => setComment(e.target.value)} />
            </div>
            <button className="btn primary" disabled={busy || !comment.trim()}
              onClick={() => run(() => api.post(`/tickets/${id}/comments`, { text: comment }), "Comment added", () => setComment(""))}>
              Post Comment
            </button>
          </div>

          <div className="panel">
            <h3>Ticket History</h3>
            <ul className="timeline">
              {[...ticket.history].reverse().map((h) => (
                <li key={h._id}>
                  <div>{h.action}</div>
                  <div className="when">{h.by?.name ? `by ${h.by.name}, ` : ""}{formatDateTime(h.at)}</div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </Layout>
  );
}
