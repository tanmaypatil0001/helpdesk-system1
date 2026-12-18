const User = require("../models/User");
const Ticket = require("../models/Ticket");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Admin: list users, filter by role and search by name or email
exports.listUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = String(req.query.role);
    if (req.query.search) {
      const rx = new RegExp(escapeRegex(String(req.query.search).trim()), "i");
      filter.$or = [{ name: rx }, { email: rx }];
    }
    const users = await User.find(filter)
      .select("-password -profilePicture")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// Admin: active agents for the "Assign Agent" dropdown
exports.listAgents = async (req, res) => {
  try {
    const agents = await User.find({ role: "agent", status: { $ne: "inactive" } })
      .select("name email")
      .sort({ name: 1 });
    res.json(agents);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const [created, assigned, resolved] = await Promise.all([
      Ticket.countDocuments({ createdBy: user._id }),
      Ticket.countDocuments({ assignedTo: user._id }),
      Ticket.countDocuments({ assignedTo: user._id, status: { $in: ["Resolved", "Closed"] } }),
    ]);
    res.json({ user, stats: { created, assigned, resolved } });
  } catch (err) {
    res.status(404).json({ message: "User not found" });
  }
};

exports.setStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["active", "inactive"].includes(status))
      return res.status(400).json({ message: "Invalid status" });
    if (req.params.id === req.user.id)
      return res.status(400).json({ message: "You cannot change your own status" });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role === "admin")
      return res.status(400).json({ message: "Admin accounts cannot be deactivated here" });

    user.status = status;
    await user.save();
    res.json({ message: `Account ${status === "active" ? "activated" : "deactivated"}` });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.setRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "agent"].includes(role))
      return res.status(400).json({ message: "Role must be user or agent" });
    if (req.params.id === req.user.id)
      return res.status(400).json({ message: "You cannot change your own role" });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.role === "admin")
      return res.status(400).json({ message: "Admin roles cannot be changed here" });

    user.role = role;
    await user.save();

    // an ex-agent should not keep tickets assigned to them
    if (role === "user") await Ticket.updateMany({ assignedTo: user._id }, { assignedTo: null });

    res.json({ message: `Role changed to ${role}` });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
