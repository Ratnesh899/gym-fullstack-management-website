import api from "./axios";

export const getExercises = async (params) => {
  try {
    return await api.get("/exercises", { params });
  } catch {
    return { data: { data: [], pagination: { page: 1, limit: 0, total: 0, totalPages: 1 } } };
  }
};

export const getExercise = async (id) => {
  try {
    return await api.get(`/exercises/${id}`);
  } catch {
    return { data: null };
  }
};

export const createExercise = async (data) => {
  try {
    return await api.post("/exercises", data);
  } catch {
    return { data: null, __local: true };
  }
};

export const updateExercise = async (id, data) => {
  try {
    return await api.put(`/exercises/${id}`, data);
  } catch {
    return { data: null, __local: true };
  }
};

export const deleteExercise = async (id) => {
  try {
    return await api.delete(`/exercises/${id}`);
  } catch {
    return { data: null, __local: true };
  }
};

export const getMuscleGroups = async () => {
  try {
    return await api.get("/exercises/muscle-groups");
  } catch {
    return { data: [] };
  }
};
