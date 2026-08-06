import axiosInstance from "./axiosInstance";

export const improveResumeApi = (resumeId) => {
  return axiosInstance.post("/improve", { resumeId });
};