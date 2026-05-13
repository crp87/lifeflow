const express = require("express");
const { body } = require("express-validator");

const { register, login, forgotPassword, resetPassword, changePassword } = require("../controllers/authController");
const { asyncHandler } = require("../utils/asyncHandler");

const { authMiddleware } = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").isString().trim().isLength({ min: 2, max: 80 }),
    body("email").isEmail().normalizeEmail(),
    body("password").isString().isLength({ min: 6, max: 100 }),
    body("role").isIn(["Admin", "Donor", "Patient"]),
    body("phone").optional().isString().trim(),
    body("bloodGroup").optional().isString().trim(),
    body("location").optional().isString().trim().notEmpty(),
  ],
  asyncHandler(register)
);

router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").isString().notEmpty()],
  asyncHandler(login)
);

router.post("/forgot-password", asyncHandler(forgotPassword));
router.post("/reset-password", asyncHandler(resetPassword));

router.put(
  "/change-password",
  authMiddleware,
  [body("oldPassword").isString().notEmpty(), body("newPassword").isString().isLength({ min: 6 })],
  asyncHandler(changePassword)
);

module.exports = router;

