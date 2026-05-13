const express = require("express");
const { body, param } = require("express-validator");

const { authMiddleware, requireRole } = require("../middleware/authMiddleware");
const donorController = require("../controllers/donorController");

const router = express.Router();

router.use(authMiddleware, requireRole("Donor"));

router.get("/me", donorController.getMe);
router.put(
  "/me",
  [
    body("name").optional().isString().trim().notEmpty(),
    body("phone").optional().isString().trim(),
    body("bloodGroup").optional().isString().trim(),
    body("location").optional().isString().trim().notEmpty(),
  ],
  donorController.updateProfile
);

router.get("/donations/history", donorController.getDonationHistory);

router.post(
  "/donations/schedule",
  [
    body("bloodGroup").optional().isString().trim(),
    body("quantityUnits").optional().isInt({ min: 1 }),
    body("scheduledDate").isISO8601().toDate(),
  ],
  donorController.scheduleDonation
);

router.get("/requests/nearby", donorController.getNearbyRequests);

module.exports = router;

