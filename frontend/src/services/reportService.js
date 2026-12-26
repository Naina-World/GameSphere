import api from "./api";
export const createReport = async (payload) => {
  const response = await api.post("/api/reports", payload);
  return response.data;
};
export const reportErrorText = (error) => error.response?.data?.message || "Something went wrong. Please try again.";
