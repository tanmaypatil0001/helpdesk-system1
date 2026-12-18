require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Ticket = require("./models/Ticket");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const admin = await User.findOne({ role: "admin" });
  if (!admin) {
    console.log("No admin user found");
    process.exit(1);
  }

  const samples = [
    ["Printer not working", "Floor 2 printer is offline", "Hardware", "High", "Open"],
    ["Cannot connect to WiFi", "Laptop shows no internet", "Network", "High", "In Progress"],
    ["Install VS Code", "Need VS Code on new PC", "Software", "Low", "Resolved"],
    ["Email password reset", "Forgot Outlook password", "Account", "Medium", "Closed"],
    ["Monitor flickering", "Screen flickers every minute", "Hardware", "Medium", "Open"],
    ["VPN not working", "Cannot access office VPN", "Network", "High", "Open"],
  ];

  await Ticket.insertMany(
    samples.map(([title, description, category, priority, status]) => ({
      title, description, category, priority, status, createdBy: admin._id,
    }))
  );

  console.log("6 sample tickets added");
  process.exit(0);
})();