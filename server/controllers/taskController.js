const Task = require("../models/Task");
const Comment = require("../models/Comment");
const { createNotification } = require("../utils/notificationHelper");
const { getIO } = require("../socket/socket");

const notifyUsers = (payload) => {
  const io = getIO();
  if (io) {
    io.emit(payload.event, payload.data);
  }
};

// ==============================
// Create Task
// ==============================
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      priority,
      assignedTo,
      dueDate,
    } = req.body;

    // Validation
    if (
      !title ||
      !description ||
      !priority ||
      !assignedTo ||
      !dueDate
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      assignedTo,
      dueDate,
      createdBy: req.user._id,
    });

    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name avatar role")
      .populate("createdBy", "name");

    if (populatedTask) {
      await createNotification({
        actor: req.user._id,
        task: populatedTask._id,
        action: `created a task: ${populatedTask.title}`,
      });
    }

    notifyUsers({
      event: "taskCreated",
      data: populatedTask,
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task: populatedTask,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==============================
// Get All Tasks
// ==============================
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate("assignedTo", "name avatar role")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==============================
// Update Task Status
// ==============================
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatus = [
      "Todo",
      "In Progress",
      "Completed",
    ];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status.",
      });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate("assignedTo", "name avatar role")
      .populate("createdBy", "name");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    await createNotification({
      actor: req.user._id,
      task: task._id,
      action: `marked task as ${status}`,
    });

    notifyUsers({
      event: "taskUpdated",
      data: task,
    });

    res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==============================
// Delete Task
// ==============================
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

      const assignedTo = task.assignedTo;
      const createdBy = task.createdBy;

      await task.deleteOne();

      try {
        await createNotification({
          actor: req.user._id,
          task: task._id,
          action: "deleted a task",
        });
      } catch (err) {
        console.error("Failed to create delete notification", err.message);
      }

      notifyUsers({
        event: "taskDeleted",
        data: task._id,
      });

      res.status(200).json({
        success: true,
        message: "Task deleted successfully.",
        taskId: task._id,
      });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTaskStatus,
  deleteTask,
};