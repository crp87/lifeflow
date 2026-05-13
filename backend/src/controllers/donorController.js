const { validationResult } = require("express-validator");

const ApiError = require("../utils/ApiError");
const { User, VALID_BLOOD_GROUPS } = require("../models/User");
const BloodRequest = require("../models/BloodRequest");
const Donation = require("../models/Donation");

const getMe = async (req, res) => {
  const user = await User.findById(req.user.id).select("-passwordHash");
  res.json({ success: true, user });
};

const updateProfile = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, "Validation error", errors.array());

  const { name, phone, bloodGroup, location, age, allergies, emergencyContact } = req.body;

  if (bloodGroup && !VALID_BLOOD_GROUPS.includes(bloodGroup)) {
    throw new ApiError(400, "Invalid bloodGroup");
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, phone, bloodGroup, location, age, allergies, emergencyContact },
    { new: true }
  ).select("-passwordHash");

  res.json({ success: true, user });
};

const getDonationHistory = async (req, res) => {
  const donations = await Donation.find({ donorId: req.user.id }).sort({ scheduledDate: -1 });
  res.json({ success: true, donations });
};

const scheduleDonation = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, "Validation error", errors.array());

  const { bloodGroup, scheduledDate } = req.body;

  const donor = await User.findById(req.user.id);
  if (!donor) throw new ApiError(404, "Donor not found");

  // If donor already has a bloodGroup, allow but also permit overrides.
  const donation = await Donation.create({
    donorId: donor._id,
    bloodGroup: bloodGroup || donor.bloodGroup,
    scheduledDate,
  });

  res.status(201).json({ success: true, donation });
};

const getNearbyRequests = async (req, res) => {
  const donor = await User.findById(req.user.id).select("bloodGroup location");
  if (!donor) throw new ApiError(404, "Donor not found");

  const requests = await BloodRequest.find({
    status: { $in: ["Pending", "Approved"] },
    bloodGroup: donor.bloodGroup,
    locationWanted: donor.location,
  })
    .populate("requestedBy", "name email")
    .sort({ createdAt: -1 });

  res.json({ success: true, requests });
};

module.exports = {
  getMe,
  updateProfile,
  getDonationHistory,
  scheduleDonation,
  getNearbyRequests,
};

