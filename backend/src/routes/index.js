const express = require("express");

const authRoutes = require("./authRoutes");
const publicRoutes = require("./publicRoutes");
const adminRoutes = require("./adminRoutes");
const donorRoutes = require("./donorRoutes");
const patientRoutes = require("./patientRoutes");
const bloodRoutes = require("./bloodRoutes");
const notificationRoutes = require("./notificationRoutes");
const donationRoutes = require("./donationRoutes");
const contactRoutes = require("./contactRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/public", publicRoutes);
router.use("/admin", adminRoutes);
router.use("/donor", donorRoutes);
router.use("/patient", patientRoutes);
router.use("/blood", bloodRoutes);
router.use("/notifications", notificationRoutes);
router.use("/donations", donationRoutes);
router.use("/contact", contactRoutes);

module.exports = router;

