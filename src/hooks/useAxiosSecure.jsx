import axios from "axios";
import { auth } from "../firebase/firebase.config";

const axiosSecure = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL || "https://tuition-bd-server-xi.vercel.app",
});
axiosSecure.interceptors.request.use(
  async (config) => {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const token = await currentUser.getIdToken(false);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (err) {
      console.error("Error attaching auth token:", err);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosSecure.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    if (status === 401 || status === 403) {
      console.warn(
        `[AxiosSecure] Unauthorized / Forbidden: ${status}`,
        error.response?.data,
      );
    }
    return Promise.reject(error);
  },
);

export const useAxiosSecure = () => {
  return axiosSecure;
};

export default useAxiosSecure;
