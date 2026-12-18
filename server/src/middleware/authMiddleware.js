const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Checks the token, then reads the CURRENT role and status from the database.
// So if an admin deactivates a user or changes a role, it works immediately.
module.exports = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer "))
    return res.status(401).json({ message: "No token" });

  try {
    const decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("role status");
    if (!user) return res.status(401).json({ message: "User not found" });
    if (user.status === "inactive")
      return res.status(401).json({ message: "Your account is deactivated" });

    req.user = { id: String(user._id), role: user.role };
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};
