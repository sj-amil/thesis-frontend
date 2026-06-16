// lib/api.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Create Axios instance
const api: AxiosInstance = axios.create({
	baseURL: API_URL,
	headers: { "Content-Type": "application/json" },
	timeout: 10000,
});

// 🔹 Request interceptor (add JWT later)
// api.interceptors.request.use(
// 	(config) => {
// 		// When you add JWT:
// 		// const token = localStorage.getItem("token");
// 		// if (token) config.headers.Authorization = `Bearer ${token}`;
// 		return config;
// 	},
// 	(error: AxiosError) => Promise.reject(error),
// );

// 🔹 Response interceptor (global error handling)
api.interceptors.response.use(
	(response) => response.data, // Auto-unwrap response.data
	(error: AxiosError) => {
		const message =
			(error.response?.data as { message?: string })?.message ||
			error.message ||
			"An unexpected error occurred";
		return Promise.reject(new Error(message));
	},
);

// Type-safe API methods
export const apiClient = {
	get: <T>(url: string, config?: AxiosRequestConfig) => api.get<T>(url, config),
	post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
		api.post<T>(url, data, config),
	patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
		api.patch<T>(url, data, config),
	delete: <T>(url: string, config?: AxiosRequestConfig) =>
		api.delete<T>(url, config),
};
