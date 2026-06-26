import "./Board.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { io } from "socket.io-client";
import TaskCard from "../components/common/TaskCard";
import TaskModal from "../components/layout/TaskModal";
import TaskDetailsModal from "../components/layout/TaskDetailsModal";
import { createTask, getTasks, updateTaskStatus } from "../services/taskService";
import { getUsers } from "../services/userService";

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";

function Board() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const socketRef = useRef(null);

  const fetchTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      console.error("Failed to load tasks", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      console.error("Failed to load users", error);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchUsers();

    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.on("taskCreated", fetchTasks);
    socket.on("taskUpdated", fetchTasks);
    socket.on("taskDeleted", fetchTasks);

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleCreateTask = async (taskData) => {
    try {
      setLoading(true);
      const createdTask = await createTask(taskData);
      setTasks((prev) => [createdTask, ...prev]);
      setIsModalOpen(false);
      socketRef.current?.emit("taskCreated", createdTask);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to create task.");
    } finally {
      setLoading(false);
    }
  };

  const todoTasks = useMemo(
    () => tasks.filter((task) => task.status === "Todo"),
    [tasks]
  );
  const progressTasks = useMemo(
    () => tasks.filter((task) => task.status === "In Progress"),
    [tasks]
  );
  const completedTasks = useMemo(
    () => tasks.filter((task) => task.status === "Completed"),
    [tasks]
  );

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId ||
      destination.droppableId === source.droppableId
    ) {
      return;
    }

    const task = tasks.find((item) => item._id === draggableId);
    if (!task) return;

    const newStatus = destination.droppableId;
    const updatedTask = { ...task, status: newStatus };

    setTasks((prevTasks) =>
      prevTasks.map((item) =>
        item._id === task._id ? updatedTask : item
      )
    );

    try {
      const savedTask = await updateTaskStatus(task._id, newStatus);
      setTasks((prevTasks) =>
        prevTasks.map((item) =>
          item._id === task._id ? savedTask : item
        )
      );
      socketRef.current?.emit("taskUpdated", savedTask);
    } catch (error) {
      console.error("Failed to update task status", error);
      setTasks((prevTasks) =>
        prevTasks.map((item) =>
          item._id === task._id ? task : item
        )
      );
    }
  };

  return (
    <div className="board-page">
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateTask}
        users={users}
        loading={loading}
      />

      <TaskDetailsModal
        isOpen={Boolean(selectedTask)}
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        socket={socketRef.current}
      />

      <div className="board-header">
        <div className="board-title">
          <h1>Project Board</h1>
          <p>Organize and manage your team's tasks.</p>
        </div>

        <button className="new-task-btn" onClick={() => setIsModalOpen(true)}>
          + New Task
        </button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="board-columns">
          <Droppable droppableId="Todo">
            {(provided) => (
              <div
                className="board-column"
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                <div className="column-header">
                  <h3>Todo</h3>
                  <span>{todoTasks.length}</span>
                </div>

                {todoTasks.map((task, index) => (
                  <Draggable key={task._id} draggableId={task._id} index={index}>
                    {(draggableProvided) => (
                      <div
                        ref={draggableProvided.innerRef}
                        {...draggableProvided.draggableProps}
                        {...draggableProvided.dragHandleProps}
                      >
                        <TaskCard task={task} onClick={() => setSelectedTask(task)} />
                      </div>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}
              </div>
            )}
          </Droppable>

          <Droppable droppableId="In Progress">
            {(provided) => (
              <div
                className="board-column"
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                <div className="column-header">
                  <h3>In Progress</h3>
                  <span>{progressTasks.length}</span>
                </div>

                {progressTasks.map((task, index) => (
                  <Draggable key={task._id} draggableId={task._id} index={index}>
                    {(draggableProvided) => (
                      <div
                        ref={draggableProvided.innerRef}
                        {...draggableProvided.draggableProps}
                        {...draggableProvided.dragHandleProps}
                      >
                        <TaskCard task={task} onClick={() => setSelectedTask(task)} />
                      </div>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}
              </div>
            )}
          </Droppable>

          <Droppable droppableId="Completed">
            {(provided) => (
              <div
                className="board-column"
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                <div className="column-header">
                  <h3>Completed</h3>
                  <span>{completedTasks.length}</span>
                </div>

                {completedTasks.map((task, index) => (
                  <Draggable key={task._id} draggableId={task._id} index={index}>
                    {(draggableProvided) => (
                      <div
                        ref={draggableProvided.innerRef}
                        {...draggableProvided.draggableProps}
                        {...draggableProvided.dragHandleProps}
                      >
                        <TaskCard task={task} onClick={() => setSelectedTask(task)} />
                      </div>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>
      </DragDropContext>
    </div>
  );
}

export default Board;