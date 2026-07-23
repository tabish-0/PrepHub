import axiosInstance from "./axiosInstance";

export const signupApi = (data) => {
  return axiosInstance.post("/auth/signup", data);
};

export const loginApi = (data) => {
  return axiosInstance.post("/auth/login", data);
};