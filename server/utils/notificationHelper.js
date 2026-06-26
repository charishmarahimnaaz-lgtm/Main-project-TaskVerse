const Notification = require("../models/Notification");
const { getIO } = require("../socket/socket");

const createNotification = async ({ user, actor, task, action }) => {
  const notification = await Notification.create({
    user,
    actor,
    task,
    action,
  });

  const populatedNotification = await Notification.findById(notification._id)
    .populate("user", "name")
    .populate("actor", "name avatar")
    .populate("task", "title")
    .lean();

  const io = getIO();
  if (io) {
    io.emit("newNotification", populatedNotification);
  }

  return notification;
};

module.exports = {
  createNotification,
};
