import "./Dashboard.css";
import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import StatsCard from "../components/common/StatsCard";
import {
  HiOutlineClipboardDocumentList,
  HiOutlineCheckCircle,
  HiOutlineClock,
} from "react-icons/hi2";
import { FiLoader } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { getTasks } from "../services/taskService";

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";

function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);

  const fetchTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      console.error("Failed to load dashboard stats", error);
    }
  };

  useEffect(() => {
    fetchTasks();

    const socket = io(SOCKET_URL);
    socket.on("taskCreated", fetchTasks);
    socket.on("taskUpdated", fetchTasks);
    socket.on("taskDeleted", fetchTasks);

    return () => {
      socket.disconnect();
    };
  }, []);

  const stats = useMemo(
    () => [
      {
        title: "Total Tasks",
        value: tasks.length,
        color: "#6366F1",
        icon: <HiOutlineClipboardDocumentList />,
      },
      {
        title: "Completed",
        value: tasks.filter((task) => task.status === "Completed").length,
        color: "#22C55E",
        icon: <HiOutlineCheckCircle />,
      },
      {
        title: "In Progress",
        value: tasks.filter((task) => task.status === "In Progress").length,
        color: "#F59E0B",
        icon: <FiLoader />,
      },
      {
        title: "Pending",
        value: tasks.filter((task) => task.status === "Todo").length,
        color: "#EF4444",
        icon: <HiOutlineClock />,
      },
    ],
    [tasks]
  );

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <h1>Welcome Back, {user?.name || "Team Member"} 👋</h1>
        <p>Manage your projects, track progress and collaborate with your team effortlessly.</p>
      </div>

      <div className="stats-grid">
        {stats.map((card) => (
          <StatsCard
            key={card.title}
            title={card.title}
            value={card.value}
            icon={card.icon}
            color={card.color}
          />
        ))}
      </div>
    </div>
  );
}

export default Dashboard;