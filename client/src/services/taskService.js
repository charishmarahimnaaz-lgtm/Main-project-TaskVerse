import API from "./api";

// Get all tasks
export const getTasks = async () => {
  const response = await API.get("/tasks");

  return response.data.tasks;
};

// Create task
export const createTask = async (taskData) => {
  const response = await API.post("/tasks", taskData);

  return response.data.task;
};

// Update status
export const updateTaskStatus = async (taskId, status) => {
  const response = await API.put(`/tasks/${taskId}`, {
    status,
  });

  return response.data.task;
};

// Delete task
export const deleteTask = async (taskId) => {
  await API.delete(`/tasks/${taskId}`);
};