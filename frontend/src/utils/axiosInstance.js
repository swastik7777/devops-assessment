import axios from "axios";
import SessionService from "./SessionService";
import { msalInstance } from "../AuthContext";
import {
  ALERT_ICONS,
  API_ENDPOINT,
  BASE_URL,
  ROUTE_PATH,
} from "../shared/constants";
import Alert from "./Alert";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Flag to track token refresh attempts
let isRefreshing = false;
let refreshSubscribers = [];

// Function to add subscribers for refresh token process
const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (newToken) => {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
};

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = SessionService.getToken();
    const tenantId = SessionService.getTenantId();
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
      config.headers["tenant-id"] = tenantId;
    }
    if (config.data instanceof FormData) {
      config.headers["Content-Type"] = "multipart/form-data";
    } else {
      // Otherwise, default to JSON for regular requests
      config.headers["Content-Type"] = "application/json";
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Prevent multiple retries for the same request

      if (isRefreshing) {
        // If another refresh is in progress, wait for the new token
        return new Promise((resolve) => {
          subscribeTokenRefresh((newToken) => {
            originalRequest.headers["jwt-token"] = newToken;
            resolve(axiosInstance(originalRequest));
          });
        });
      }

      isRefreshing = true;
      try {
        const refreshToken = SessionService.getRefreshToken();
        if (!refreshToken) throw new Error("No refresh token available");

        const resp = await axios.post(
          `${API_ENDPOINT.REFRESH_TOKEN}?refresh_token=${refreshToken}`
        );
        const newToken = resp.data?.access_token;

        if (!newToken) throw new Error("Failed to get new access token");

        SessionService.setToken(newToken);
        onRefreshed(newToken); // Notify all waiting requests

        isRefreshing = false;
        originalRequest.headers["jwt-token"] = newToken;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        console.error("Error refreshing token:", refreshError);
        isRefreshing = false;

        Alert("Session expired. Please log in again.", ALERT_ICONS.ERROR);
        SessionService.clearStorage();
        window.location.href = ROUTE_PATH.LOGIN;
        return Promise.reject(refreshError);
      }
    } else if (error.response?.status === 500) {
      Alert("500 Internal server error", ALERT_ICONS.ERROR);
    } else {
      const errorMessage =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message;
      Alert(errorMessage, ALERT_ICONS.ERROR);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
