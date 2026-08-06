import axiosInstance from "./axiosInstance";

export const generateResumeApi = (data) => {
  return axiosInstance.post("/builder/generate", data);
};