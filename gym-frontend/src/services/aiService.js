import api from "../api/axios";

export async function getDietPlan(data) {
  try {
    const res = await api.post("/ai/diet-plan", data);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to get diet plan");
  }
}

export async function sendFitnessChat(message, history = []) {
  try {
    const res = await api.post("/ai/chat", { message, history });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to send message");
  }
}

export async function getExerciseInfo(exerciseName) {
  try {
    const res = await api.post("/ai/exercise-info", { exerciseName });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to get exercise info");
  }
}

export async function getProgressAnalysis(data) {
  try {
    const res = await api.post("/ai/progress-analysis", data);
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.error || err.message || "Failed to analyze progress");
  }
}
