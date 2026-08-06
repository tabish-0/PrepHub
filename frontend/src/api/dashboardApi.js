import axiosInstance from "./axiosInstance";

export const getDashboardAnalyticsApi = () => {
  return axiosInstance.get("/dashboard/analytics");
};