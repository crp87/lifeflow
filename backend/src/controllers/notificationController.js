const Notification = require("../models/Notification");

const getMyNotifications = async (req, res) => {
  const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, notifications });
};

const markRead = async (req, res) => {
  const { id } = req.params;
  const updated = await Notification.findOneAndUpdate(
    { _id: id, userId: req.user.id },
    { $set: { read: true } },
    { new: true }
  );
  res.json({ success: true, notification: updated });
};

const markAllRead = async (req, res) => {
  await Notification.updateMany({ userId: req.user.id, read: false }, { $set: { read: true } });
  res.json({ success: true });
};

module.exports = { getMyNotifications, markRead, markAllRead };

