const { validationResult } = require("express-validator");

const ApiError = require("../utils/ApiError");
const { User } = require("../models/User");
const BloodInventory = require("../models/BloodInventory");
const BloodRequest = require("../models/BloodRequest");
const Notification = require("../models/Notification");

const getOverview = async (req, res) => {
  const [donorsCount, requestsCount, unitsAgg] = await Promise.all([
    User.countDocuments({ role: "Donor" }),
    BloodRequest.countDocuments({}),
    BloodInventory.aggregate([{ $group: { _id: null, totalUnits: { $sum: "$units" } } }]),
  ]);

  const totalUnits = unitsAgg?.[0]?.totalUnits ?? 0;
  res.json({ success: true, overview: { totalDonors: donorsCount, totalRequests: requestsCount, totalUnits } });
};

const getRequestsByStatus = async (_req, res) => {
  const statuses = ["Pending", "Approved", "Rejected", "Fulfilled"];
  const results = await Promise.all(
    statuses.map(async (s) => ({
      status: s,
      count: await BloodRequest.countDocuments({ status: s }),
    }))
  );

  res.json({ success: true, data: results });
};

const listUsers = async (_req, res) => {
  const users = await User.find({}, "-passwordHash").sort({ createdAt: -1 });
  res.json({ success: true, users });
};

const deleteUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, "Validation error", errors.array());

  const { id } = req.params;
  await User.findByIdAndDelete(id);
  res.json({ success: true, message: "User deleted" });
};

const getInventory = async (_req, res) => {
  const inventory = await BloodInventory.find({}).sort({ location: 1, bloodGroup: 1 });
  res.json({ success: true, inventory });
};

const updateInventory = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, "Validation error", errors.array());

  const { bloodGroup, location, units } = req.body;

  const stdLocation = location.trim().charAt(0).toUpperCase() + location.trim().slice(1).toLowerCase();
  const stdBloodGroup = bloodGroup.trim().toUpperCase();
  const invRegex = new RegExp(`^${location.trim()}$`, "i");

  let inventoryRecord = await BloodInventory.findOne({
    bloodGroup: stdBloodGroup,
    location: invRegex
  });

  if (inventoryRecord) {
    inventoryRecord.units += units;
    inventoryRecord.lastUpdated = new Date();
    await inventoryRecord.save();
    return res.json({ success: true, inventory: inventoryRecord });
  } else {
    // Create if doesn't exist.
    const created = await BloodInventory.create({ 
      bloodGroup: stdBloodGroup, 
      location: stdLocation, 
      units, 
      lastUpdated: new Date() 
    });
    return res.json({ success: true, inventory: created });
  }
};

const listRequests = async (_req, res) => {
  const requests = await BloodRequest.find({})
    .populate("requestedBy", "name email role bloodGroup location")
    .sort({ createdAt: -1 });
  res.json({ success: true, requests });
};

const decideRequest = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw new ApiError(400, "Validation error", errors.array());

  const { status, donorIds } = req.body;
  const { id } = req.params;

  const request = await BloodRequest.findById(id);
  if (!request) throw new ApiError(404, "Request not found");

  if (!["Approved", "Rejected"].includes(status)) {
    throw new ApiError(400, "Invalid decision status");
  }

  if (request.status === status) {
    return res.json({ success: true, request });
  }

  // Handle Inventory Deduction
  if (status === "Approved") {
    const inv = await BloodInventory.findOne({
      bloodGroup: request.bloodGroup,
      location: { $regex: new RegExp(`^${request.locationWanted.trim()}$`, "i") }
    });

    if (!inv || inv.units < request.quantityUnits) {
      throw new ApiError(400, `Stock is not available! Not enough ${request.bloodGroup} units at ${request.locationWanted}. Available: ${inv ? inv.units : 0}`);
    }

    inv.units -= request.quantityUnits;
    inv.lastUpdated = new Date();
    await inv.save();
  } else if (status === "Rejected" && request.status === "Approved") {
    // Restore units if changing from Approved back to Rejected
    await BloodInventory.findOneAndUpdate(
      {
        bloodGroup: request.bloodGroup,
        location: { $regex: new RegExp(`^${request.locationWanted.trim()}$`, "i") }
      },
      { $inc: { units: request.quantityUnits }, $set: { lastUpdated: new Date() } }
    );
  }

  request.status = status;
  request.adminDecisionBy = req.user.id;
  request.donorIds = Array.isArray(donorIds) ? donorIds : [];

  await request.save();

  const patient = await User.findById(request.requestedBy);
  if (patient) {
    await Notification.create({
      userId: patient._id,
      type: "RequestDecision",
      message: status === "Approved" ? "Your blood request has been approved." : "Your blood request has been rejected.",
    });
  }

  if (status === "Approved" && Array.isArray(request.donorIds) && request.donorIds.length > 0) {
    await Notification.insertMany(
      request.donorIds.map((donorId) => ({
        userId: donorId,
        type: "NearbyRequest",
        message: `A new blood request (${request.bloodGroup}) is pending fulfillment.`,
      }))
    );
  }

  res.json({ success: true, request });
};

module.exports = {
  getOverview,
  getRequestsByStatus,
  listUsers,
  deleteUser,
  getInventory,
  updateInventory,
  listRequests,
  decideRequest,
};

