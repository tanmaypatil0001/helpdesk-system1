import { useEffect, useState, useCallback } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import api from "../services/api";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import { formatDate, formatDuration } from "../utils/format";

const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];

function BarList({ data, colorByName }) {
  const max = Math.max(1, ...Object.values(data));
  return (
    <>
      {Object.entries(data).map(([name, n]) => (
        <div className="bar-row" key={name}>
          <span className="name">{name}</span>
          <div className="bar-track">
            <div className={`bar-fill ${colorByName ? name : ""}`} style={{ width: `${(n / max) * 100}%` }} />
          </div>
          <span className="num">{n}</span>
        </div>
      ))}
    </>
  );
}

export default function Reports() {
  const [filters, setFilters] = useState({ from: "", to: "", status: "" });
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async (f) => {
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
      const { data } = await api.get("/reports", { params });
      setReport(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot load report");
    }
  }, []);

  useEffect(() => { load(filters); }, []); // first load

  const setFilter = (name) => (e) => setFilters({ ...filters, [name]: e.target.value });
  const clear = () => {
    const empty = { from: "", to: "", status: "" };
    setFilters(empty);
    load(empty);
  };

  const rowsForExport = () =>
    report.rows.map((r) => ({
      "Ticket ID": r.ticketId,
      Title: r.title,
      User: r.user,
      Category: r.category,
      Priority: r.priority,
      Status: r.status,
      "Assigned Agent": r.agent,
      Created: formatDate(r.createdAt),
      Resolved: formatDate(r.resolvedAt),
    }));

  const exportPDF = () => {
    const c = report.counts;
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(16);
    doc.text("Helpdesk Ticket Report", 14, 16);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 23);
    doc.text(
      `Total: ${c.total}   Open: ${c.open}   In Progress: ${c.inProgress}   Resolved: ${c.resolved}   Closed: ${c.closed}   Average resolution time: ${formatDuration(report.avgResolutionHours)}`,
      14, 29
    );
    const rows = rowsForExport();
    autoTable(doc, {
      startY: 34,
      head: [Object.keys(rows[0] || { "Ticket ID": "" })],
      body: rows.map((r) => Object.values(r)),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [79, 70, 229] },
    });
    doc.save("helpdesk-report.pdf");
  };

  const exportExcel = () => {
    const c = report.counts;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
      { Metric: "Total Tickets", Value: c.total },
      { Metric: "Open Tickets", Value: c.open },
      { Metric: "In Progress Tickets", Value: c.inProgress },
      { Metric: "Resolved Tickets", Value: c.resolved },
      { Metric: "Closed Tickets", Value: c.closed },
      { Metric: "Average Resolution Time", Value: formatDuration(report.avgResolutionHours) },
    ]), "Summary");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rowsForExport()), "Tickets");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(report.agentPerformance.map((a) => ({
      Agent: a.name,
      Assigned: a.assigned,
      "In Progress": a.inProgress,
      Resolved: a.resolved,
      "Avg Resolution": formatDuration(a.avgResolutionHours),
    }))), "Agent Performance");
    XLSX.writeFile(wb, "helpdesk-report.xlsx");
  };

  return (
    <Layout title="Reports">
      <div className="panel">
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div>
            <div className="hint" style={{ marginTop: 0 }}>From date</div>
            <input className="input" type="date" value={filters.from} onChange={setFilter("from")} />
          </div>
          <div>
            <div className="hint" style={{ marginTop: 0 }}>To date</div>
            <input className="input" type="date" value={filters.to} onChange={setFilter("to")} />
          </div>
          <div>
            <div className="hint" style={{ marginTop: 0 }}>Status</div>
            <select className="select" value={filters.status} onChange={setFilter("status")}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div style={{ alignSelf: "flex-end" }} className="btn-row">
            <button className="btn primary" onClick={() => load(filters)}>Apply Filter</button>
            <button className="btn" onClick={clear}>Clear</button>
          </div>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}
      {!report && !error && <p className="empty">Loading...</p>}

      {report && (
        <>
          <div className="stats-grid">
            <StatCard label="Total Tickets" value={report.counts.total} />
            <StatCard label="Open Tickets" value={report.counts.open} cls="open" />
            <StatCard label="Resolved Tickets" value={report.counts.resolved} cls="resolved" />
            <StatCard label="Average Resolution Time" value={formatDuration(report.avgResolutionHours)} cls="closed" />
          </div>

          <div className="two-col">
            <div className="panel">
              <h3>Tickets by Priority</h3>
              <BarList data={report.byPriority} colorByName />
            </div>
            <div className="panel">
              <h3>Tickets by Category</h3>
              <BarList data={report.byCategory} />
            </div>
          </div>

          <div className="panel">
            <h3>Agent Performance</h3>
            {report.agentPerformance.length === 0 ? (
              <p className="empty">No agents yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Agent</th><th>Assigned</th><th>In Progress</th><th>Resolved</th><th>Avg Resolution Time</th></tr>
                  </thead>
                  <tbody>
                    {report.agentPerformance.map((a) => (
                      <tr key={a.agentId}>
                        <td>{a.name}</td>
                        <td>{a.assigned}</td>
                        <td>{a.inProgress}</td>
                        <td>{a.resolved}</td>
                        <td>{formatDuration(a.avgResolutionHours)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel-head">
              <h3>Export Report</h3>
              <div className="btn-row">
                <button className="btn danger" disabled={!report.rows.length} onClick={exportPDF}>Export PDF</button>
                <button className="btn success" disabled={!report.rows.length} onClick={exportExcel}>Export Excel</button>
              </div>
            </div>
            <p className="hint" style={{ margin: 0 }}>
              {report.rows.length
                ? `The export includes the ${report.rows.length} ticket(s) matching your filters.`
                : "No tickets match your filters, so there is nothing to export."}
            </p>
          </div>
        </>
      )}
    </Layout>
  );
}
