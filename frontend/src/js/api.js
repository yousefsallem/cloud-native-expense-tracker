// API Configuration
const API_BASE_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:8080/api/v1'
    : '/api/v1';

// API Client
class API {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }

    getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
        };
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        return headers;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            ...options,
            headers: {
                ...this.getHeaders(),
                ...options.headers,
            },
        };

        try {
            const response = await fetch(url, config);

            if (response.status === 401) {
                this.setToken(null);
                window.location.hash = '#/login';
                throw new Error('Unauthorized');
            }

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.detail || 'Request failed');
            }

            if (response.status === 204) {
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth endpoints
    async login(username, password) {
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);

        const data = await this.request('/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData,
        });

        this.setToken(data.access_token);
        return data;
    }

    async register(email, username, password, fullName = '') {
        return await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({
                email,
                username,
                password,
                full_name: fullName,
            }),
        });
    }

    async getCurrentUser() {
        return await this.request('/auth/me');
    }

    // Transaction endpoints
    async getTransactions(skip = 0, limit = 100) {
        return await this.request(`/transactions?skip=${skip}&limit=${limit}`);
    }

    async getTransaction(id) {
        return await this.request(`/transactions/${id}`);
    }

    async createTransaction(data) {
        return await this.request('/transactions', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateTransaction(id, data) {
        return await this.request(`/transactions/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteTransaction(id) {
        return await this.request(`/transactions/${id}`, {
            method: 'DELETE',
        });
    }

    // Health check
    async healthCheck() {
        return await this.request('/health');
    }
}

export default new API();
