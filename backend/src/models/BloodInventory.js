const mongoose = require("mongoose");

const BloodInventorySchema = new mongoose.Schema(
  {
    bloodGroup: { type: String, required: true, index: true },
    location: { type: String, required: true, index: true },
    units: { type: Number, required: true, default: 0, min: 0 },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

BloodInventorySchema.index({ bloodGroup: 1, location: 1 }, { unique: true });

module.exports = mongoose.model("BloodInventory", BloodInventorySchema);

