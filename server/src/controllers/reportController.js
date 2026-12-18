const Ticket = require("../models/Ticket");
const User = require("../models/User");

const hoursBetween = (a, b) => (new Date(b) - new Date(a)) / 36e5;
const average = (list) =>
  list.length ? Math.round((list.reduce((s, n) => s + n, 0) / list.length) * 10) / 10 : 0;

exports.getReport = async (req, res) => {
  try {
    const { from, to, status } = req.query;
    const match = {};

    if (from || to) {
      match.createdAt = {};
      if (from) match.createdAt.$gte = new Date(from);
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        match.createdAt.$lte = end;
      }
    }
    if (status) match.status = String(status);

    const [tickets, agents] = await Promise.all([
      Ticket.find(match)
        .populate("createdBy", "name")
        .populate("assignedTo", "name")
        .sort({ createdAt: -1 })
        .lean(),
      User.find({ role: "agent" }).select("name").lean(),
    ]);

    const count = (s) => tickets.filter((t) => t.status === s).length;

    const byPriority = { Low: 0, Medium: 0, High: 0 };
    const byCategory = { Hardware: 0, Software: 0, Network: 0, Account: 0, Other: 0 };
    tickets.forEach((t) => {
      byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
      byCategory[t.category] = (byCategory[t.category] || 0) + 1;
    });

    const resolutionTimes = tickets
      .filter((t) => t.resolvedAt)
      .map((t) => hoursBetween(t.createdAt, t.resolvedAt));

    const agentPerformance = agents.map((a) => {
      const mine = tickets.filter((t) => t.assignedTo && String(t.assignedTo._id) === String(a._id));
      const times = mine.filter((t) => t.resolvedAt).map((t) => hoursBetween(t.createdAt, t.resolvedAt));
      return {
        agentId: a._id,
        name: a.name,
        assigned: mine.length,
        inProgress: mine.filter((t) => t.status === "In Progress").length,
        resolved: mine.filter((t) => t.status === "Resolved" || t.status === "Closed").length,
        avgResolutionHours: average(times),
      };
    });

    const rows = tickets.map((t) => ({
      ticketId: t.ticketId || "-",
      title: t.title,
      user: t.createdBy?.name || "-",
      category: t.category,
      priority: t.priority,
      status: t.status,
      agent: t.assignedTo?.name || "Unassigned",
      createdAt: t.createdAt,
      resolvedAt: t.resolvedAt || null,
    }));

    res.json({
      counts: {
        total: tickets.length,
        open: count("Open"),
        inProgress: count("In Progress"),
        resolved: count("Resolved"),
        closed: count("Closed"),
      },
      avgResolutionHours: average(resolutionTimes),
      byPriority,
      byCategory,
      agentPerformance,
      rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
