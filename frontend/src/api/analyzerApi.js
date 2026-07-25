import axiosInstance from "./axiosInstance";

export const analyzeResumeApi = (data) => {
  return axiosInstance.post("/analyzer/score", data);
};