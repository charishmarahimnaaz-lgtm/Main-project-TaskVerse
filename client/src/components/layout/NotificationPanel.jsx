import { useEffect, useState } from "react";
import { FaBell, FaCheck } from "react-icons/fa";
import "./NotificationPanel.css";
import { getNotifications, markNotificationRead, markAllNotificationsRead } from "../../services/notificationService";
import { useAuth } from "../../context/AuthContext";

function NotificationPanel({ open, onClose, socket }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const { user } = useAuth();

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    loadNotifications();
  }, [open]);

  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (notification) => {
      if (!notification) return;

      const notificationUserId = notification.user?._id
        ? notification.user._id.toString()
        : notification.user?.toString();

      if (notificationUserId && notificationUserId !== user?._id) {
        return;
      }

      setNotifications((prev) => [notification, ...prev]);
    };

    socket.on("newNotification", handleNewNotification);

    return () => {
      socket.off("newNotification", handleNewNotification);
    };
  }, [socket, user]);

  const handleMarkRead = async (notificationId) => {
    try {
      const updated = await markNotificationRead(notificationId);
      setNotifications((prev) =>
        prev.map((item) =>
          item._id === updated._id ? { ...item, read: true } : item
        )
      );
    } catch (error) {
      console.error("Failed to mark read", error);
    }
  };

  const handleMarkAll = async () => {
    try {
      setMarkingAll(true);
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    } catch (error) {
      console.error("Failed to mark all read", error);
    } finally {
      setMarkingAll(false);
    }
  };

  const formatTime = (timestamp) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hr ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  };

  if (!open) return null;

  return (
    <div className="notification-panel-overlay" onClick={onClose}>
      <div className="notification-panel" onClick={(e) => e.stopPropagation()}>
        <div className="notification-panel-header">
          <div>
            <h3>Notifications</h3>
            <p>{user?.name || "Team"}, stay informed in real time.</p>
          </div>
          <button className="mark-all-btn" onClick={handleMarkAll} disabled={markingAll}>
            {markingAll ? "Marking..." : "Mark all read"}
          </button>
        </div>

        <div className="notification-list">
          {loading ? (
            <p className="panel-empty">Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <p className="panel-empty">No notifications yet.</p>
          ) : (
            notifications.map((item) => (
              <div key={item._id} className={`notification-card ${item.read ? "read" : "unread"}`}>
                <div className="notification-avatar">{item.actor?.avatar || item.actor?.name?.charAt(0)}</div>
                <div className="notification-body">
                  <div className="notification-meta">
                    <span>{item.actor?.name || "Someone"}</span>
                    <span>{formatTime(item.createdAt)}</span>
                  </div>
                  <p className="notification-action">{item.action}</p>
                  <p className="notification-task">{item.task?.title}</p>
                </div>
                {!item.read && (
                  <button className="notification-read-btn" onClick={() => handleMarkRead(item._id)}>
                    <FaCheck />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default NotificationPanel;
