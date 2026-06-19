import api from "./axios";

export const checkIn = (data) => api.post("/attendance/check-in", data);
export const checkOut = (id) => api.put(`/attendance/${id}/check-out`);
export const getMemberAttendance = (memberId, params) =>
  api.get(`/attendance/member/${memberId}`, { params });
