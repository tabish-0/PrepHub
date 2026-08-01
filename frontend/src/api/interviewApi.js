import axiosInstance from "./axiosInstance";

export const startInterviewApi = (payload) => {
  return axiosInstance.post("/interview/start", payload);
};

export const submitAnswerApi = (questionId, answerText) => {
  return axiosInstance.post("/interview/answer", { questionId, answerText });
};

export const getInterviewHistoryApi = () => {
  return axiosInstance.get("/interview/history");
};

export const getSessionDetailApi = (sessionId) => {
  return axiosInstance.get(`/interview/session/${sessionId}`);
};