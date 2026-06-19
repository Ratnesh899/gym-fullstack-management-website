import toast from "react-hot-toast";

export function handleApiError(error, fallback = "Something went wrong") {
  if (error?.response) {
    const { status, data } = error.response;
    const message = data?.error || data?.message || fallback;

    if (status === 400) return message;
    if (status === 401) return "Session expired. Please log in again.";
    if (status === 403) return "You don't have permission to perform this action.";
    if (status === 404) return "Resource not found.";
    if (status === 409) return message;
    if (status >= 500) return "Server error. Please try again later.";
    return message;
  }

  if (error?.code === "ECONNABORTED") {
    return "Request timed out. Please check your connection.";
  }

  if (!error?.response && error?.message === "Network Error") {
    return "Unable to connect to the server. Please check if the backend is running.";
  }

  return error?.message || fallback;
}

export function showApiError(error, fallback) {
  toast.error(handleApiError(error, fallback));
}
