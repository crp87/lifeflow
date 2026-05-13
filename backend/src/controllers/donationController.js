const { validationResult } = require("express-validator");

const ApiError = require("../utils/ApiError");
const Donation = require("../models/Donation");
const { User } = require("../models/User");
const BloodInventory = require("../models/BloodInventory");
const Notification = require("../models/Notification");

const scheduleDonation = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, "Validation error", errors.array());

  const { bloodGroup, quantityUnits, scheduledDate } = req.body;

  const donor = await User.findById(req.user.id);
  if (!donor) throw new ApiError(404, "Donor not found");

  const donation = await Donation.create({
    donorId: donor._id,
    bloodGroup: bloodGroup || donor.bloodGroup,
    quantityUnits: quantityUnits || 1,
    scheduledDate,
    status: "Scheduled",
  });

  res.status(201).json({ success: true, donation });
};

const getMyDonations = async (req, res) => {
  const donations = await Donation.find({ donorId: req.user.id }).sort({ scheduledDate: -1 });
  res.json({ success: true, donations });
};

const adminCompleteDonation = async (req, res) => {
  const { id } = req.params;

  const donation = await Donation.findById(id);
  if (!donation) throw new ApiError(404, "Donation not found");
  if (donation.status === "Completed") {
    return res.json({ success: true, donation });
  }

  const donor = await User.findById(donation.donorId);
  if (!donor) throw new ApiError(404, "Donor not found");
  if (!donor.location) throw new ApiError(400, "Donor location missing");

  donation.status = "Completed";
  await donation.save();

  // Helper to standardize location string (e.g., "ahmedabad" -> "Ahmedabad")
  const stdLocation = donor.location.trim().charAt(0).toUpperCase() + donor.location.trim().slice(1).toLowerCase();
  const stdBloodGroup = donation.bloodGroup.trim().toUpperCase();

  // Increment stock for donor's location and donation bloodGroup.
  const invRegex = new RegExp(`^${donor.location.trim()}$`, "i");
  let inv = await BloodInventory.findOne({
    bloodGroup: stdBloodGroup,
    location: invRegex
  });

  if (inv) {
    inv.units += donation.quantityUnits;
    inv.lastUpdated = new Date();
    await inv.save();
  } else {
    await BloodInventory.create({
      bloodGroup: stdBloodGroup,
      location: stdLocation,
      units: donation.quantityUnits,
      lastUpdated: new Date()
    });
  }

  res.json({ success: true, donation });
};

const getAllDonations = async (_req, res) => {
  const donations = await Donation.find({})
    .populate("donorId", "name email phone location bloodGroup")
    .sort({ scheduledDate: -1 });
  res.json({ success: true, donations });
};

const adminCancelDonation = async (req, res) => {
  const { id } = req.params;

  const donation = await Donation.findById(id);
  if (!donation) throw new ApiError(404, "Donation not found");
  if (donation.status === "Cancelled") {
    return res.json({ success: true, donation });
  }

  donation.status = "Cancelled";
  await donation.save();

  // Create notification for donor
  await Notification.create({
    userId: donation.donorId,
    type: "DonationCancelled",
    message: `Your scheduled blood donation for ${new Date(donation.scheduledDate).toLocaleDateString()} has been cancelled by the admin.`,
  });

  res.json({ success: true, donation });
};

module.exports = { scheduleDonation, getMyDonations, adminCompleteDonation, getAllDonations, adminCancelDonation };

