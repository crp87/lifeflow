const express = require("express");
const { param } = require("express-validator");

const { authMiddleware } = require("../middleware/authMiddleware");
const notificationController = require("../controllers/notificationController");

const router = express.Router();

router.use(authMiddleware); // any authenticated role can view notifications

router.get("/", notificationController.getMyNotifications);
router.post("/mark-read/:id", [param("id").isMongoId()], notificationController.markRead);
router.post("/mark-all-read", notificationController.markAllRead);

module.exports = router;

