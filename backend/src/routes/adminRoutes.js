const express = require("express");
const { body, param } = require("express-validator");

const { authMiddleware, requireRole } = require("../middleware/authMiddleware");
const adminController = require("../controllers/adminController");

const router = express.Router();

// Everything under /admin requires Admin role.
router.use(authMiddleware, requireRole("Admin"));

router.get("/reports/overview", adminController.getOverview);
router.get("/reports/requests-by-status", adminController.getRequestsByStatus);

router.get("/users", adminController.listUsers);
router.delete("/users/:id", [param("id").isMongoId()], adminController.deleteUser);

router.get("/inventory", adminController.getInventory);
router.post(
  "/inventory/update",
  [
    body("bloodGroup").isString().notEmpty(),
    body("location").isString().notEmpty(),
    body("units").isNumeric().isInt({ min: 0 }),
  ],
  adminController.updateInventory
);

router.get("/requests", adminController.listRequests);
router.post(
  "/requests/:id/decision",
  [
    param("id").isMongoId(),
    body("status").isIn(["Approved", "Rejected"]),
    body("donorIds").optional().isArray(),
  ],
  adminController.decideRequest
);

module.exports = router;

