import { useEffect, useState } from "react";
import { FaTimes, FaUserCircle, FaRegComments, FaTrash, FaTrashAlt, FaRegFileAlt, FaUser as FaUserIcon, FaExclamationCircle, FaToggleOn, FaCalendarAlt } from "react-icons/fa";
import { addComment as addCommentRequest, getComments, deleteComment as deleteCommentRequest } from "../../services/commentService";
import { deleteTask as deleteTaskRequest } from "../../services/taskService";
import "./TaskModal.css";
import { useAuth } from "../../context/AuthContext";

function TaskDetailsModal({ isOpen, task, onClose, socket }) {
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingTask, setDeletingTask] = useState(false);
  const { user } = useAuth();
  const currentUserId = user?._id;

  useEffect(() => {
    if (!isOpen || !task) return;

    const loadComments = async () => {
      try {
        const data = await getComments(task._id);
        setComments(data);
      } catch (error) {
        console.error("Failed to load comments", error);
      }
    };

    loadComments();
  }, [isOpen, task]);

  useEffect(() => {
    if (!socket || !task) return;

    const handleNewComment = (comment) => {
      if (comment.task === task._id || comment.task?._id === task._id) {
        setComments((prev) => [...prev, comment]);
      }
    };

    const handleCommentDeleted = (payload) => {
      if (payload.taskId === task._id || payload.taskId?._id === task._id) {
        setComments((prev) => prev.filter((c) => c._id !== payload.commentId));
      }
    };

    const handleTaskDeleted = (taskId) => {
      if (taskId === task._id || taskId?._id === task._id) {
        onClose();
      }
    };

    socket.on("newComment", handleNewComment);
    socket.on("commentDeleted", handleCommentDeleted);
    socket.on("taskDeleted", handleTaskDeleted);

    return () => {
      socket.off("newComment", handleNewComment);
      socket.off("commentDeleted", handleCommentDeleted);
      socket.off("taskDeleted", handleTaskDeleted);
    };
  }, [socket, task, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) return;

    try {
      setLoading(true);
      const comment = await addCommentRequest(task._id, commentText.trim());
      setComments((prev) => [...prev, comment]);
      setCommentText("");
      socket?.emit("newComment", comment);
    } catch (error) {
      console.error("Failed to add comment", error);
      alert(error.response?.data?.message || "Unable to post comment.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm("Delete this comment?")) return;
    try {
      await deleteCommentRequest(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      socket?.emit("commentDeleted", { commentId, taskId: task._id });
    } catch (error) {
      console.error("Failed to delete comment", error);
      alert(error.response?.data?.message || "Unable to delete comment.");
    }
  };

  const handleDeleteTask = async () => {
    if (!confirm("Delete this task? This cannot be undone.")) return;
    try {
      setDeletingTask(true);
      await deleteTaskRequest(task._id);
      socket?.emit("taskDeleted", task._id);
      onClose();
    } catch (error) {
      console.error("Failed to delete task", error);
      alert(error.response?.data?.message || "Unable to delete task.");
    } finally {
      setDeletingTask(false);
    }
  };

  if (!isOpen || !task) return null;

  return (
    <div className="modal-overlay">
      <div className="task-modal comments-modal">
        <div className="modal-header">
          <div>
            <h2>{task.title}</h2>
            <p className="modal-subtitle">Task details</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="task-details-body">
          <div>
            <div className="task-card">
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <FaRegFileAlt style={{ color: "#93C5FD" }} />
                  <div>
                    <strong>Description</strong>
                    <p>{task.description}</p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <FaUserIcon style={{ color: "#60A5FA" }} />
                  <div>
                    <strong>Assigned To</strong>
                    <p>{task.assignedTo?.name || "Unassigned"}</p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <FaExclamationCircle style={{ color: "#F59E0B" }} />
                  <div>
                    <strong>Priority</strong>
                    <p>{task.priority}</p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <FaToggleOn style={{ color: "#34D399" }} />
                  <div>
                    <strong>Status</strong>
                    <p>{task.status}</p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <FaCalendarAlt style={{ color: "#60A5FA" }} />
                  <div>
                    <strong>Due Date</strong>
                    <p>{new Date(task.dueDate).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="comments-section">
              <div className="comments-header">
                <FaRegComments />
                <h3>Comments</h3>
              </div>

              <div className="comments-list">
                {comments.length ? (
                  comments.map((comment) => (
                    <div key={comment._id} className="comment-item">
                      <div className="comment-avatar">
                        {comment.user?.avatar || comment.user?.name?.charAt(0) || <FaUserCircle />}
                      </div>
                      <div className="comment-content">
                        <div className="comment-meta">
                          <span>{comment.user?.name || "Unknown"}</span>
                          <span>{new Date(comment.createdAt).toLocaleString()}</span>
                        </div>
                        <p>{comment.text}</p>
                      </div>
                      {comment.user?._id === currentUserId && (
                        <button className="comment-delete-btn" onClick={() => handleDeleteComment(comment._id)} title="Delete comment">
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="empty-comments">No comments yet. Add one below.</p>
                )}
              </div>

              <form className="comment-form" onSubmit={handleSubmit}>
                <textarea
                  rows={3}
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button type="submit" className="create-btn" disabled={loading}>
                  {loading ? "Posting..." : "Post Comment"}
                </button>
              </form>

              <div style={{ marginTop: 12 }}>
                <button className="delete-task-full" onClick={handleDeleteTask} disabled={deletingTask}>
                  Delete Task
                </button>
              </div>
            </div>
          </div>

          <div>
            {/* right column can be used for activity or quick info later */}
            <div className="task-card">
              <h4 style={{ color: "#CBD5E1", margin: 0 }}>Quick Info</h4>
              <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
                <div style={{ color: "#94A3B8", fontSize: 13 }}>Created By</div>
                <div style={{ color: "#E6EEF8", fontWeight: 700 }}>{task.createdBy?.name}</div>
                <div style={{ height: 8 }} />
                <div style={{ color: "#94A3B8", fontSize: 13 }}>Tags</div>
                <div style={{ color: "#E6EEF8" }}>{(task.tags || []).join(", ")}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskDetailsModal;
