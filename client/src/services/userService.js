import API from "./api";

// Get all users
export const getUsers = async () => {
  const response = await API.get("/users");
  return response.data.users;
};