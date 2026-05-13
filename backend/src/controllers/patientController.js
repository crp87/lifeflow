const { validationResult } = require("express-validator");

const ApiError = require("../utils/ApiError");
const { User, VALID_BLOOD_GROUPS } = require("../models/User");
const BloodRequest = require("../models/BloodRequest");
const BloodInventory = require("../models/BloodInventory");
const Donation = require("../models/Donation");

const getMe = async (req, res) => {
  const user = await User.findById(req.user.id).select("-passwordHash");
  res.json({ success: true, user });
};

const updateProfile = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, "Validation error", errors.array());

  const { name, phone, location, bloodGroup, age, allergies, emergencyContact } = req.body;

  if (bloodGroup && !VALID_BLOOD_GROUPS.includes(bloodGroup)) {
    throw new ApiError(400, "Invalid bloodGroup");
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name, phone, location, bloodGroup, age, allergies, emergencyContact },
    { new: true }
  ).select("-passwordHash");

  res.json({ success: true, user });
};

const requestBlood = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, "Validation error", errors.array());

  const { bloodGroup, quantityUnits, locationWanted } = req.body;

  const request = await BloodRequest.create({
    requestedBy: req.user.id,
    bloodGroup,
    quantityUnits,
    locationWanted,
    status: "Pending",
  });

  res.status(201).json({ success: true, request });
};

const getMyRequests = async (req, res) => {
  const requests = await BloodRequest.find({ requestedBy: req.user.id }).sort({ createdAt: -1 });
  res.json({ success: true, requests });
};

const searchAvailability = async (req, res) => {
  const { bloodGroup, location } = req.query;
  
  const query = {};
  if (bloodGroup) query.bloodGroup = bloodGroup;
  if (location) query.location = { $regex: new RegExp(location, "i") }; 

  const inventoryList = await BloodInventory.find(query).sort({ units: -1 }).lean();
  
  const upcomingDonations = await Donation.find({ ...query, status: "Scheduled", scheduledDate: { $gte: new Date() } })
    .sort({ scheduledDate: 1 })
    .limit(5);

  res.json({
    success: true,
    availability: inventoryList,
    upcomingDonations,
  });
};

module.exports = {
  getMe,
  updateProfile,
  requestBlood,
  getMyRequests,
  searchAvailability,
};

