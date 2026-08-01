import axiosInstance from "./axiosInstance";

export const sendChatMessageApi = (resumeId, message, history) => {
  return axiosInstance.post("/chat", { resumeId, message, history });
};