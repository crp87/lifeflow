const { User } = require("../models/User");
const BloodInventory = require("../models/BloodInventory");

const getAvailability = async (req, res) => {
  const { bloodGroup, location } = req.query;
  if (!bloodGroup || !location) {
    return res.status(400).json({ success: false, message: "bloodGroup and location are required" });
  }

  const inventory = await BloodInventory.findOne({ bloodGroup, location }).lean();
  const donors = await User.find(
    { role: "Donor", bloodGroup, location },
    "name email phone location bloodGroup"
  ).limit(10);

  res.json({
    success: true,
    availability: {
      bloodGroup,
      location,
      availableUnits: inventory?.units ?? 0,
      donors,
    },
  });
};

const searchDonors = async (req, res) => {
  const { bloodGroup, location } = req.query;
  const filter = { role: "Donor" };
  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (location) filter.location = location;

  const donors = await User.find(filter, "name email phone location bloodGroup").limit(50);
  res.json({ success: true, donors });
};

module.exports = { getAvailability, searchDonors };

