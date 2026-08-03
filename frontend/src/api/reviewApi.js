import axiosInstance from "./axiosInstance";

export const reviewResumeApi = (data) => {
  return axiosInstance.post("/review", data);
};