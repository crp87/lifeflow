const express = require("express");
const { query } = require("express-validator");

const { authMiddleware, requireRole } = require("../middleware/authMiddleware");
const bloodController = require("../controllers/bloodController");

const router = express.Router();

// Public search endpoints (no auth needed) for a smoother real-world UX.
router.get(
  "/availability",
  [query("bloodGroup").isString().trim().notEmpty(), query("location").isString().trim().notEmpty()],
  bloodController.getAvailability
);

router.get("/donors", [query("bloodGroup").optional().isString().trim(), query("location").optional().isString().trim()], bloodController.searchDonors);

module.exports = router;

