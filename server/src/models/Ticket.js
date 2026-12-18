const mongoose = require("mongoose");
const Counter = require("./Counter");

const ticketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, unique: true, sparse: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ["Hardware", "Software", "Network", "Account", "Other"],
      default: "Other",
    },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Closed"],
      default: "Open",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    attachment: {
      originalName: String,
      filename: String,
    },
    comments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    history: [
      {
        action: String,
        by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        at: { type: Date, default: Date.now },
      },
    ],
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Give every new ticket a readable ID like TKT-0001
ticketSchema.pre("validate", async function () {
  if (this.isNew && !this.ticketId) {
    const counter = await Counter.findByIdAndUpdate(
      "ticket",
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    this.ticketId = "TKT-" + String(counter.seq).padStart(4, "0");
  }
});

module.exports = mongoose.model("Ticket", ticketSchema);
