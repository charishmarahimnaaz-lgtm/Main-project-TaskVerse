const Comment = require("../models/Comment");
const Task = require("../models/Task");
const { createNotification } = require("../utils/notificationHelper");
const { getIO } = require("../socket/socket");

const notifyUsers = (payload) => {
  const io = getIO();
  if (io) {
    io.emit(payload.event, payload.data);
  }
};

// Add Comment
const addComment = async (req, res) => {
  try {
    const comment = await Comment.create({
      task: req.body.task,
      user: req.user._id,
      text: req.body.text,
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate("user", "name avatar");

    const task = await Task.findById(req.body.task).populate("assignedTo", "name");

    await createNotification({
      actor: req.user._id,
      task: task._id,
      action: `commented on task: ${populatedComment.text}`,
    });

    notifyUsers({
      event: "newComment",
      data: populatedComment,
    });

    res.status(201).json({
      success: true,
      comment: populatedComment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Comments of a Task
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({
      task: req.params.taskId,
    })
      .populate("user", "name avatar")
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      comments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id).populate("user", "name avatar");

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    if (!comment.user._id.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this comment.",
      });
    }

    const taskId = comment.task;
    const assignedTo = comment.task && (await Task.findById(comment.task)).assignedTo;
    const createdBy = comment.user;

    await comment.deleteOne();

    try {
      await createNotification({
        actor: req.user._id,
        task: taskId,
        action: "deleted a comment",
      });
    } catch (err) {
      console.error("Failed to create comment delete notification", err.message);
    }

    notifyUsers({
      event: "commentDeleted",
      data: {
        taskId,
        commentId: comment._id,
      },
    });

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully.",
      commentId: comment._id,
      taskId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addComment,
  getComments,
  deleteComment,
};