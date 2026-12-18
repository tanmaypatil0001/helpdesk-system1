const Ticket = require("../models/Ticket");
const User = require("../models/User");

const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
const idOf = (v) => (v ? String(v._id || v) : "");
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const fail = (res, err) => {
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.name === "CastError") return res.status(404).json({ message: "Ticket not found" });
  console.error(err);
  res.status(500).json({ message: "Server error" });
};

const listPopulate = (q) =>
  q.populate("createdBy", "name email").populate("assignedTo", "name email");

const loadFull = (id) =>
  Ticket.findById(id)
    .populate("createdBy", "name email")
    .populate("assignedTo", "name email")
    .populate("comments.user", "name role")
    .populate("history.by", "name");

// search + filters from the query string
const buildFilter = async (query, searchUsers) => {
  const f = {};
  if (query.status) f.status = String(query.status);
  if (query.priority) f.priority = String(query.priority);
  if (query.category) f.category = String(query.category);
  if (query.search) {
    const rx = new RegExp(escapeRegex(String(query.search).trim()), "i");
    const or = [{ title: rx }, { ticketId: rx }];
    if (searchUsers) {
      const users = await User.find({ name: rx }).select("_id");
      if (users.length) or.push({ createdBy: { $in: users.map((u) => u._id) } });
    }
    f.$or = or;
  }
  return f;
};

const canAccess = (ticket, user) =>
  user.role === "admin" ||
  idOf(ticket.createdBy) === user.id ||
  idOf(ticket.assignedTo) === user.id;

// ---------- create ----------
exports.createTicket = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;
    if (!title || !title.trim() || !description || !description.trim())
      return res.status(400).json({ message: "Title and description are required" });

    const ticket = new Ticket({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      createdBy: req.user.id,
      attachment: req.file
        ? { originalName: req.file.originalname, filename: req.file.filename }
        : undefined,
      history: [{ action: "Ticket created", by: req.user.id }],
    });
    await ticket.save();
    res.status(201).json(ticket);
  } catch (err) {
    fail(res, err);
  }
};

// ---------- lists ----------
exports.getAllTickets = async (req, res) => {
  try {
    const filter = await buildFilter(req.query, true);
    res.json(await listPopulate(Ticket.find(filter).sort({ createdAt: -1 })));
  } catch (err) {
    fail(res, err);
  }
};

exports.getMyTickets = async (req, res) => {
  try {
    const filter = await buildFilter(req.query, false);
    filter.createdBy = req.user.id;
    res.json(await listPopulate(Ticket.find(filter).sort({ createdAt: -1 })));
  } catch (err) {
    fail(res, err);
  }
};

exports.getAssignedTickets = async (req, res) => {
  try {
    const filter = await buildFilter(req.query, true);
    filter.assignedTo = req.user.id;
    res.json(await listPopulate(Ticket.find(filter).sort({ createdAt: -1 })));
  } catch (err) {
    fail(res, err);
  }
};

// ---------- one ticket ----------
exports.getTicket = async (req, res) => {
  try {
    const ticket = await loadFull(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (!canAccess(ticket, req.user))
      return res.status(403).json({ message: "You cannot view this ticket" });
    res.json(ticket);
  } catch (err) {
    fail(res, err);
  }
};

// ---------- update status (agent or admin) ----------
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    if (req.user.role === "agent" && idOf(ticket.assignedTo) !== req.user.id)
      return res.status(403).json({ message: "You can only update tickets assigned to you" });

    if (ticket.status !== status) {
      const old = ticket.status;
      ticket.status = status;
      if (status === "Resolved" || status === "Closed") {
        if (!ticket.resolvedAt) ticket.resolvedAt = new Date();
      } else {
        ticket.resolvedAt = null;
      }
      ticket.history.push({ action: `Status changed from ${old} to ${status}`, by: req.user.id });
      await ticket.save();
    }
    res.json(await loadFull(ticket._id));
  } catch (err) {
    fail(res, err);
  }
};

// ---------- assign agent (admin) ----------
exports.assignAgent = async (req, res) => {
  try {
    const { agentId } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    if (!agentId) {
      ticket.assignedTo = null;
      ticket.history.push({ action: "Agent unassigned", by: req.user.id });
    } else {
      const agent = await User.findById(agentId);
      if (!agent || agent.role !== "agent")
        return res.status(400).json({ message: "Selected user is not an agent" });
      if (agent.status === "inactive")
        return res.status(400).json({ message: "This agent account is deactivated" });
      ticket.assignedTo = agent._id;
      ticket.history.push({ action: `Assigned to ${agent.name}`, by: req.user.id });
    }
    await ticket.save();
    res.json(await loadFull(ticket._id));
  } catch (err) {
    fail(res, err);
  }
};

// ---------- accept ticket (agent) ----------
exports.acceptTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (idOf(ticket.assignedTo) !== req.user.id)
      return res.status(403).json({ message: "This ticket is not assigned to you" });
    if (ticket.status !== "Open")
      return res.status(400).json({ message: "Only open tickets can be accepted" });

    ticket.status = "In Progress";
    ticket.history.push({ action: "Ticket accepted. Status changed to In Progress", by: req.user.id });
    await ticket.save();
    res.json(await loadFull(ticket._id));
  } catch (err) {
    fail(res, err);
  }
};

// ---------- comments ----------
exports.addComment = async (req, res) => {
  try {
    const text = (req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Comment cannot be empty" });

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (!canAccess(ticket, req.user))
      return res.status(403).json({ message: "You cannot comment on this ticket" });

    ticket.comments.push({ user: req.user.id, text });
    await ticket.save();
    res.status(201).json(await loadFull(ticket._id));
  } catch (err) {
    fail(res, err);
  }
};
