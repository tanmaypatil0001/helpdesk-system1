const Ticket = require("../models/Ticket");

const statusCounts = async (filter = {}) => {
  const [total, open, inProgress, resolved, closed] = await Promise.all([
    Ticket.countDocuments(filter),
    Ticket.countDocuments({ ...filter, status: "Open" }),
    Ticket.countDocuments({ ...filter, status: "In Progress" }),
    Ticket.countDocuments({ ...filter, status: "Resolved" }),
    Ticket.countDocuments({ ...filter, status: "Closed" }),
  ]);
  return { total, open, inProgress, resolved, closed };
};

const recent = (filter, limit = 5) =>
  Ticket.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("createdBy", "name")
    .populate("assignedTo", "name");

exports.getAdminStats = async (req, res) => {
  try {
    const [counts, recentTickets, highPriority] = await Promise.all([
      statusCounts(),
      recent({}),
      recent({ priority: "High", status: { $in: ["Open", "In Progress"] } }),
    ]);
    res.json({ counts, recent: recentTickets, highPriority });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getUserStats = async (req, res) => {
  try {
    const filter = { createdBy: req.user.id };
    const [counts, recentTickets] = await Promise.all([statusCounts(filter), recent(filter)]);
    res.json({ counts, recent: recentTickets });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAgentStats = async (req, res) => {
  try {
    const filter = { assignedTo: req.user.id };
    const [counts, recentTickets] = await Promise.all([statusCounts(filter), recent(filter)]);
    res.json({ counts, recent: recentTickets });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
