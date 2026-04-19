import axios from "axios";
import { getSession } from "./auth/sessionStore";
import { supabase } from "./supabaseClient";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000",
});

api.interceptors.request.use(async (config) => {
  const session = getSession();

  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }

  return config;
});
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    // Ako dobiješ 401, ovde možeš da odradiš logout ili čišćenje
    if (error.response?.status === 401) {
      console.warn("Sesija je nevalidna ili je nema.");
    }
    return Promise.reject(error);
  },
);

export default api;
