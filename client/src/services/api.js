import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5000/api" });

// where uploaded attachments are served from
export const FILE_URL = "http://localhost:5000/uploads";

// attach the token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// if the token is invalid or the account was deactivated, go back to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem("token")) {
      localStorage.clear();
      window.location.href = "/";
    }
    return Promise.reject(err);
  }
);

export default api;
