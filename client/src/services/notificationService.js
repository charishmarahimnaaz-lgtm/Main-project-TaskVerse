import API from "./api";

export const getNotifications = async () => {
  const response = await API.get("/notifications");
  return response.data.notifications;
};

export const markNotificationRead = async (notificationId) => {
  const response = await API.put(`/notifications/${notificationId}/read`);
  return response.data.notification;
};

export const markAllNotificationsRead = async () => {
  await API.put(`/notifications/read-all`);
};
