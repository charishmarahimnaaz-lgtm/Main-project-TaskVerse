import "./TaskCard.css";
import { FiCalendar, FiFlag } from "react-icons/fi";

function TaskCard({
  title,
  priority,
  assignee,
  dueDate,
}) {
  return (
    <div className="task-card">

      <h4>{title}</h4>

      <div className="task-priority">
        <FiFlag />
        <span>{priority}</span>
      </div>

      <div className="task-footer">

        <div className="task-date">
          <FiCalendar />
          <span>{dueDate}</span>
        </div>

        <div className="task-avatar">
          {assignee.charAt(0).toUpperCase()}
        </div>

      </div>

    </div>
  );
}

export default TaskCard;