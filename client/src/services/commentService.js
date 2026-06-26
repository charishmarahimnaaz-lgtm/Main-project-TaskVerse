import API from "./api";

// Get comments for a task
export const getComments = async (taskId) => {
  const response = await API.get(`/comments/${taskId}`);
  return response.data.comments;
};

// Add a comment to a task
export const addComment = async (taskId, text) => {
  const response = await API.post("/comments", {
    task: taskId,
    text,
  });
  return response.data.comment;
};

// Delete a comment
export const deleteComment = async (commentId) => {
  const response = await API.delete(`/comments/${commentId}`);
  return response.data;
};
