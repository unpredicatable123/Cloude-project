import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
});

// Interceptor to add auth token to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor to handle 401 (expired / invalid token) globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Only redirect if there was a token (i.e. the session expired)
            const token = localStorage.getItem('token');
            if (token) {
                localStorage.removeItem('token');
                // Avoid redirect loop if already on login page
                if (!window.location.pathname.includes('/login')) {
                    window.location.href = '/login?expired=1';
                }
            }
        }
        return Promise.reject(error);
    }
);

export default api;
