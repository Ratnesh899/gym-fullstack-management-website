import { io } from "socket.io-client";
import { getAccessToken } from "../utils/token";

let socket = null;

export function connectSocket() {
  const token = getAccessToken();
  if (!token || socket?.connected) return socket;

  socket = io(import.meta.env.VITE_API_URL || "http://localhost:8000", {
    auth: { token },
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });

  socket.on("connect", () => console.log("Socket connected"));
  socket.on("disconnect", () => console.log("Socket disconnected"));
  socket.on("connect_error", (err) => console.error("Socket error:", err.message));

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket() {
  return socket;
}

export function onEvent(event, callback) {
  if (socket) socket.on(event, callback);
  return () => { if (socket) socket.off(event, callback); };
}

export function listenPaymentSuccess(callback) {
  return onEvent("payment_success", callback);
}

export function listenPaymentUpdated(callback) {
  return onEvent("payment_updated", callback);
}

export function listenNotificationNew(callback) {
  return onEvent("notification_new", callback);
}

export function listenInvoicePaid(callback) {
  return onEvent("invoice_paid", callback);
}
