const express = require("express");
const { body, param, query } = require("express-validator");

const { authMiddleware, requireRole } = require("../middleware/authMiddleware");
const patientController = require("../controllers/patientController");

const router = express.Router();

router.use(authMiddleware, requireRole("Patient"));

router.get("/me", patientController.getMe);
router.put(
  "/me",
  [
    body("name").optional().isString().trim().notEmpty(),
    body("phone").optional().isString().trim(),
    body("location").optional().isString().trim().notEmpty(),
    body("bloodGroup").optional().isString().trim(),
  ],
  patientController.updateProfile
);

router.post(
  "/blood-requests",
  [
    body("bloodGroup").isString().trim().notEmpty(),
    body("quantityUnits").isInt({ min: 1 }),
    body("locationWanted").isString().trim().notEmpty(),
  ],
  patientController.requestBlood
);

router.get("/requests", patientController.getMyRequests);

// Search availability for a blood group at a location.
router.get(
  "/availability/search",
  [query("bloodGroup").isString().trim().notEmpty(), query("location").isString().trim().notEmpty()],
  patientController.searchAvailability
);

module.exports = router;

