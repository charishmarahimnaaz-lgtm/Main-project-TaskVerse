import "./Navbar.css";
import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiSearch, FiBell, FiChevronDown, FiLogOut } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import NotificationPanel from "./NotificationPanel";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const socketRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const titles = {
    "/dashboard": "Dashboard",
    "/board": "Board",
    "/team": "Team",
    "/profile": "Profile",
  };

  const pageTitle = titles[location.pathname] || "TaskVerse";

  useEffect(() => {
    if (!user) return;

    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    const bump = () => setUnreadCount((c) => c + 1);

    socket.on("newNotification", bump);

    return () => socket.disconnect();
  }, [user]);

  useEffect(() => {
    // reset badge when panel opens
    if (notifOpen) setUnreadCount(0);
  }, [notifOpen]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // profile navigation removed per UI polish requirements

  return (
    <header className="navbar">

      <div className="navbar-left">
        <h2>{pageTitle}</h2>
      </div>

      <div className="navbar-right">

        <button className="icon-btn">
          <FiSearch />
        </button>

        <div style={{ position: "relative" }}>
          <button
            className="icon-btn notification-btn"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Open notifications"
          >
            <FiBell />
            {unreadCount > 0 && (
              <span className="notification-dot">{unreadCount}</span>
            )}
          </button>

          <NotificationPanel
            open={notifOpen}
            onClose={() => setNotifOpen(false)}
            socket={socketRef.current}
          />
        </div>

        <div className="profile-wrapper" onClick={() => setOpen(!open)}>
          <div className="avatar">{user?.avatar || user?.name?.charAt(0) || "U"}</div>
          <FiChevronDown className="chevron" />

          {open && (
            <div className="profile-menu">
              <div className="profile-header">
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div className="avatar">{user?.avatar || user?.name?.charAt(0) || "U"}</div>
                  <div>
                    <h4 style={{ margin: 0 }}>{user?.name || "User"}</h4>
                    <p style={{ margin: 0, color: "#94A3B8" }}>{user?.role || "Team Member"}</p>
                  </div>
                </div>

              </div>

              <button className="logout-btn" onClick={handleLogout}>
                <FiLogOut /> Logout
              </button>
            </div>
          )}
        </div>

      </div>

    </header>
  );
}