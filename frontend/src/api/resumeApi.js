import axiosInstance from "./axiosInstance";

export const uploadResumeApi = (file) => {
  const formData = new FormData();
  formData.append("file", file);

  return axiosInstance.post("/resume/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getMyResumesApi = () => {
  return axiosInstance.get("/resume");
};