import axiosInstance from "./axiosInstance";

export const saveProfileApi = (data) => {
  return axiosInstance.post("/profile", data);
};

export const getMyProfileApi = () => {
  return axiosInstance.get("/profile/me");
};