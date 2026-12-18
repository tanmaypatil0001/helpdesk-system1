require("dotenv").config();
const mongoose = require("mongoose");
const Ticket = require("./models/Ticket");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const result = await Ticket.deleteMany({
    title: {
      $in: [
        "Printer not working",
        "Cannot connect to WiFi",
        "Install VS Code",
        "Email password reset",
        "Monitor flickering",
        "VPN not working",
      ],
    },
  });
  console.log(`${result.deletedCount} tickets deleted`);
  process.exit(0);
})();