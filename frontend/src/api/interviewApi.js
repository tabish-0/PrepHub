import axiosInstance from "./axiosInstance";

export const startInterviewApi = (targetRole) => {
  return axiosInstance.post("/interview/start", { targetRole });
};

export const submitAnswerApi = (questionId, answerText) => {
  return axiosInstance.post("/interview/answer", { questionId, answerText });
};