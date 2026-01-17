import axios from "axios";

const api = axios.create({
  baseURL: "/api", // Gateway
});

export default api;
