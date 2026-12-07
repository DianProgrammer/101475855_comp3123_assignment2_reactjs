import axios from "axios";

// Create an Axios instance to use the same backend URL
// for all API requests in the application.
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
});

// Get the token from local storage and add it to the
// request header if the user is logged in.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// If the token is expired or invalid, remove it from
// local storage and send the user back to the login page.
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (
            error.response?.status === 401 &&
            !error.config?.url?.includes("/user/login")
        ) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }

        return Promise.reject(error);
    }
);

export default api;