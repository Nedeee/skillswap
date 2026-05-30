import axios from 'axios';

// Definim adresa de baza a backend-ului nostru Spring Boot
const api = axios.create({
    baseURL: 'http://localhost:8080/api',
});

// Interceptor: Inainte ca orice request sa plece spre backend,
// verificam daca avem un token in LocalStorage si il atasam la header
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;