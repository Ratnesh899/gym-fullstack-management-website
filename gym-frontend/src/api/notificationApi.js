import api from "./axios";

export const getNotifications = async (params) => {
  return await api.get("/notifications", { params });
};

export const markAsRead = async (id) => {
  return await api.put(`/notifications/${id}/read`);
};

export const markAllAsRead = async () => {
  return await api.put("/notifications/read-all");
};

export const markNotificationRead = markAsRead;

export const deleteNotification = async (id) => {
  return await api.delete(`/notifications/${id}`);
};
