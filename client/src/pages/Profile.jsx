import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";
import "./Profile.css";
import { useAuth } from "../context/AuthContext";
import { getTasks } from "../services/taskService";

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);

  const fetchTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      console.error("Failed to load profile tasks", error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const assignedTasks = useMemo(
    () => tasks.filter((task) => task.assignedTo?._id === user?.id).length,
    [tasks, user]
  );

  const createdTasks = useMemo(
    () => tasks.filter((task) => task.createdBy?._id === user?.id).length,
    [tasks, user]
  );

  const completedTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.assignedTo?._id === user?.id &&
          task.status === "Completed"
      ).length,
    [tasks, user]
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">{user.avatar || user.name?.charAt(0)}</div>
        <div>
          <h1>{user.name}</h1>
          <p>{user.role}</p>
          <span>{user.email}</span>
        </div>
      </div>

      <div className="profile-stats">
        <div className="profile-card">
          <h3>Assigned Tasks</h3>
          <p>{assignedTasks}</p>
        </div>
        <div className="profile-card">
          <h3>Created Tasks</h3>
          <p>{createdTasks}</p>
        </div>
        <div className="profile-card">
          <h3>Completed Tasks</h3>
          <p>{completedTasks}</p>
        </div>
      </div>

      <div className="profile-actions">
        <button className="logout-btn" onClick={handleLogout}>
          <FiLogOut /> Logout
        </button>
      </div>
    </div>
  );
}

export default Profile;