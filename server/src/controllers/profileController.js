const bcrypt = require("bcryptjs");
const User = require("../models/User");

exports.getProfile = async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, profilePicture } = req.body;

    if (!name || !name.trim()) return res.status(400).json({ message: "Full name is required" });
    if (phone && !/^[0-9]{10}$/.test(phone))
      return res.status(400).json({ message: "Phone number must be 10 digits" });
    if (profilePicture) {
      if (!profilePicture.startsWith("data:image/"))
        return res.status(400).json({ message: "Invalid profile picture" });
      if (profilePicture.length > 700000)
        return res.status(400).json({ message: "Profile picture is too large" });
    }

    const user = await User.findById(req.user.id);
    user.name = name.trim();
    user.phone = phone || "";
    user.profilePicture = profilePicture || "";
    await user.save();

    const safe = user.toObject();
    delete safe.password;
    res.json(safe);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword)
      return res.status(400).json({ message: "Please fill all password fields" });
    if (newPassword.length < 6)
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    if (newPassword !== confirmPassword)
      return res.status(400).json({ message: "New passwords do not match" });

    const user = await User.findById(req.user.id);
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(400).json({ message: "Current password is incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password changed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
