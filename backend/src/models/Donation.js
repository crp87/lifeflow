const mongoose = require("mongoose");

const DonationSchema = new mongoose.Schema(
  {
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    bloodGroup: { type: String, required: true, index: true },
    quantityUnits: { type: Number, required: true, min: 1, default: 1 },
    scheduledDate: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled"],
      default: "Scheduled",
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Donation", DonationSchema);

