const express = require("express");
const { body, param } = require("express-validator");

const { authMiddleware, requireRole } = require("../middleware/authMiddleware");
const donationController = require("../controllers/donationController");

const router = express.Router();

router.use(authMiddleware);

// Donor endpoints
router.get("/me", requireRole("Donor"), donationController.getMyDonations);
router.post(
  "/schedule",
  requireRole("Donor"),
  [
    body("bloodGroup").optional().isString().trim(),
    body("quantityUnits").optional().isInt({ min: 1 }),
    body("scheduledDate").isISO8601().toDate(),
  ],
  donationController.scheduleDonation
);

// Admin list endpoint: Get all donations
router.get("/all", requireRole("Admin"), donationController.getAllDonations);

// Admin completion endpoint: marks donation completed and increments blood stock.
router.post(
  "/:id/complete",
  requireRole("Admin"),
  [param("id").isMongoId()],
  donationController.adminCompleteDonation
);

// Admin cancel endpoint: marks donation cancelled
router.post(
  "/:id/cancel",
  requireRole("Admin"),
  [param("id").isMongoId()],
  donationController.adminCancelDonation
);

module.exports = router;

