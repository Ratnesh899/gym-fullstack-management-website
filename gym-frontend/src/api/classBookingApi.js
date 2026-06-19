import api from "./axios";

export const getClassBookings = (params) => api.get("/class-bookings", { params });
export const createBooking = (data) => api.post("/class-bookings", data);
export const cancelBooking = (id) => api.put(`/class-bookings/${id}/cancel`);
export const deleteBooking = (id) => api.delete(`/class-bookings/${id}`);
