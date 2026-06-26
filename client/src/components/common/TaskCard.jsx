import "./TaskCard.css";
import { FaUserCircle, FaCalendarAlt } from "react-icons/fa";

function TaskCard({ task, onClick }) {
  const priorityClass = task.priority.toLowerCase();

  return (
    <div className="task-card">

      <div className={`task-priority ${priorityClass}`}>
        {task.priority}
      </div>

      <h3>{task.title}</h3>

      <p>{task.description}</p>

      <div className="task-footer">

        <div className="task-user">
          <FaUserCircle />
          <span>
            {task.assignedTo?.name || "Unassigned"}
          </span>
        </div>

        <div className="task-date">
          <FaCalendarAlt />
          <span>
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        </div>

      </div>

      <button className="details-btn" type="button" onClick={() => onClick?.(task)}>
        View Details
      </button>

    </div>
  );
}

export default TaskCard;