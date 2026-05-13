const mongoose = require("mongoose");

const BloodRequestSchema = new mongoose.Schema(
  {
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    bloodGroup: { type: String, required: true, index: true },
    quantityUnits: { type: Number, required: true, min: 1, default: 1 },
    locationWanted: { type: String, required: true, index: true },
    status: {
      type: String,
      required: true,
      enum: ["Pending", "Approved", "Rejected", "Fulfilled"],
      default: "Pending",
      index: true,
    },
    adminDecisionBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    donorIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    fulfilledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BloodRequest", BloodRequestSchema);

