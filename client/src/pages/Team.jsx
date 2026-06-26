import { useEffect, useMemo, useState } from "react";
import "./Team.css";
import { getTasks } from "../services/taskService";
import { getUsers } from "../services/userService";
import { io } from "socket.io-client";
import { FaEnvelope } from "react-icons/fa";

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";

function Team() {
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      console.error("Failed to load team members", error);
    }
  };

  const fetchTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      console.error("Failed to load tasks", error);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchTasks();

    const socket = io(SOCKET_URL);
    socket.on("taskCreated", fetchTasks);
    socket.on("taskUpdated", fetchTasks);
    socket.on("taskDeleted", fetchTasks);

    return () => {
      socket.disconnect();
    };
  }, []);

  const mapped = useMemo(
    () =>
      users.map((member) => {
        const assigned = tasks.filter(
          (task) => task.assignedTo?._id === member._id
        ).length;
        const completed = tasks.filter(
          (task) =>
            task.assignedTo?._id === member._id &&
            task.status === "Completed"
        ).length;

        return {
          ...member,
          assigned,
          completed,
        };
      }),
    [tasks, users]
  );

  const lead = mapped.find((m) => m.role && m.role.toLowerCase().includes("lead")) || mapped[0];
  const members = mapped.filter((m) => m._id !== lead?._id && m.role && m.role.toLowerCase().includes("member"));

  return (
    <div className="team-page">
      <div className="team-header">
        <p className="page-subtitle">Team members and task responsibilities.</p>
      </div>

      <div className="team-table">
        <div className="team-table-head">
          <span>Member</span>
          <span>Name & Role</span>
          <span>Assigned</span>
          <span>Completed</span>
          <span>Email</span>
        </div>

        {lead && (
          <div className="team-row lead-row">
            <div className="avatar-cell">
              <div className="avatar">{lead.avatar || lead.name?.charAt(0)}</div>
            </div>
            <div className="name-cell">
              <h3>{lead.name}</h3>
              <div className="role-badge">{lead.role || "Lead"}</div>
            </div>
            <div className="stat-cell">
              <div className="stat-num">{lead.assigned}</div>
              <div className="stat-label">Assigned</div>
            </div>
            <div className="stat-cell">
              <div className="stat-num">{lead.completed}</div>
              <div className="stat-label">Completed</div>
            </div>
            <div className="email-cell">{lead.email}</div>
          </div>
        )}

        {members.length === 0 ? (
          <div className="empty-state">No team members found.</div>
        ) : (
          members.map((member) => (
            <div className="team-row member-row" key={member._id}>
              <div className="avatar-cell">
                <div className="avatar">{member.avatar || member.name?.charAt(0)}</div>
              </div>
              <div className="name-cell">
                <h3>{member.name}</h3>
                <div className="role-badge">{member.role}</div>
              </div>
              <div className="stat-cell">
                <div className="stat-num">{member.assigned}</div>
                <div className="stat-label">Assigned</div>
              </div>
              <div className="stat-cell">
                <div className="stat-num">{member.completed}</div>
                <div className="stat-label">Completed</div>
              </div>
              <div className="email-cell">{member.email}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Team;