const express = require("express");

const router = express.Router();

const {
  addComment,
  getComments,
  deleteComment,
} = require("../controllers/commentController");

const {
  protect,
} = require("../middleware/authMiddleware");

router.post("/", protect, addComment);
router.delete("/:id", protect, deleteComment);
router.get("/:taskId", protect, getComments);

module.exports = router;