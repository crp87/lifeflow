const { User } = require("../models/User");
const BloodRequest = require("../models/BloodRequest");
const BloodInventory = require("../models/BloodInventory");

const getStats = async (_req, res) => {
  const [totalDonors, totalRequests, unitsAgg] = await Promise.all([
    User.countDocuments({ role: "Donor" }),
    BloodRequest.countDocuments({}),
    BloodInventory.aggregate([{ $group: { _id: null, totalUnits: { $sum: "$units" } } }]),
  ]);

  const totalUnits = unitsAgg?.[0]?.totalUnits ?? 0;
  res.json({ success: true, stats: { totalDonors, totalRequests, totalUnits } });
};

module.exports = { getStats };

