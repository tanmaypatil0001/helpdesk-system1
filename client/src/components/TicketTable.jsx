import { useNavigate } from "react-router-dom";
import { StatusBadge, PriorityBadge } from "./Badges";
import { formatDate } from "../utils/format";

// Small table used on the dashboards. Click a row to open the ticket.
export default function TicketTable({ tickets, showUser = true, showAgent = true }) {
  const navigate = useNavigate();
  if (!tickets.length) return <p className="empty">No tickets yet.</p>;

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Ticket ID</th>
            <th>Title</th>
            {showUser && <th>Created By</th>}
            <th>Priority</th>
            <th>Status</th>
            {showAgent && <th>Assigned Agent</th>}
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr key={t._id} className="clickable" onClick={() => navigate(`/ticket/${t._id}`)}>
              <td className="ticket-code">{t.ticketId || "-"}</td>
              <td>{t.title}</td>
              {showUser && <td>{t.createdBy?.name || "-"}</td>}
              <td><PriorityBadge value={t.priority} /></td>
              <td><StatusBadge value={t.status} /></td>
              {showAgent && <td>{t.assignedTo?.name || "Unassigned"}</td>}
              <td>{formatDate(t.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
