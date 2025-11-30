import api from './api.js';

// Simple router
class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = null;

        window.addEventListener('hashchange', () => this.handleRoute());
        window.addEventListener('load', () => this.handleRoute());
    }

    addRoute(path, handler) {
        this.routes[path] = handler;
    }

    handleRoute() {
        const hash = window.location.hash.slice(1) || '/';
        const route = this.routes[hash] || this.routes['/404'];

        if (route) {
            this.currentRoute = hash;
            route();
        }
    }

    navigate(path) {
        window.location.hash = `#${path}`;
    }
}

const router = new Router();

// Toast Notification System
class Toast {
    static container = null;

    static init() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        }
    }

    static show(message, type = 'success') {
        this.init();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-message">${message}</div>
        `;

        this.container.appendChild(toast);

        // Trigger animation
        requestAnimationFrame(() => {
            toast.classList.add('active');
        });

        // Auto remove
        setTimeout(() => {
            toast.classList.remove('active');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }
}

// Modal System
class Modal {
    static overlay = null;
    static currentModal = null;

    static init() {
        if (!this.overlay) {
            this.overlay = document.createElement('div');
            this.overlay.className = 'modal-overlay';
            this.overlay.innerHTML = '<div class="modal-container"></div>';

            // Close on overlay click
            this.overlay.addEventListener('click', (e) => {
                if (e.target === this.overlay) {
                    this.close();
                }
            });

            document.body.appendChild(this.overlay);
        }
    }

    static show(title, content, footer = '') {
        this.init();

        const container = this.overlay.querySelector('.modal-container');
        container.innerHTML = `
            <div class="modal-header">
                <div class="modal-title">${title}</div>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">${content}</div>
            ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
        `;

        // Close button handler
        container.querySelector('.modal-close').addEventListener('click', () => this.close());

        this.overlay.classList.add('active');
        this.currentModal = container;
        return container;
    }

    static close() {
        if (this.overlay) {
            this.overlay.classList.remove('active');
            this.currentModal = null;
        }
    }
}

// Check if user is authenticated
function isAuthenticated() {
    return !!localStorage.getItem('token');
}

// Require authentication middleware
function requireAuth(handler) {
    return () => {
        if (!isAuthenticated()) {
            router.navigate('/login');
            return;
        }
        handler();
    };
}

// Logout function
function logout() {
    api.setToken(null);
    router.navigate('/login');
}

// Show loading spinner
function showLoading() {
    document.getElementById('app').innerHTML = '<div class="spinner"></div>';
}

// Show error message
function showError(message) {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <div class="card" style="margin-top: 2rem; background-color: #fee2e2; border: 1px solid #ef4444;">
                <p style="color: #991b1b; font-weight: 500;">${message}</p>
            </div>
        </div>
    `;
}

// Login Page
function renderLogin() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="auth-container">
            <div class="auth-card">
                <h1 class="auth-title">Expense Tracker</h1>
                <form id="login-form">
                    <div class="form-group">
                        <label class="form-label">Username</label>
                        <input type="text" id="username" class="form-input" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <input type="password" id="password" class="form-input" required>
                    </div>
                    <div id="login-error" class="form-error hidden"></div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Login</button>
                </form>
                <div class="auth-link">
                    Don't have an account? <a href="#/register">Register</a>
                </div>
            </div>
        </div>
    `;

    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorEl = document.getElementById('login-error');

        try {
            await api.login(username, password);
            router.navigate('/dashboard');
        } catch (error) {
            errorEl.textContent = error.message;
            errorEl.classList.remove('hidden');
        }
    });
}

// Register Page
function renderRegister() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="auth-container">
            <div class="auth-card">
                <h1 class="auth-title">Create Account</h1>
                <form id="register-form">
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" id="email" class="form-input" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Username</label>
                        <input type="text" id="username" class="form-input" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Full Name (optional)</label>
                        <input type="text" id="fullname" class="form-input">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Password</label>
                        <input type="password" id="password" class="form-input" required minlength="8">
                    </div>
                    <div id="register-error" class="form-error hidden"></div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Register</button>
                </form>
                <div class="auth-link">
                    Already have an account? <a href="#/login">Login</a>
                </div>
            </div>
        </div>
    `;

    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const fullname = document.getElementById('fullname').value;
        const errorEl = document.getElementById('register-error');

        try {
            await api.register(email, username, password, fullname);
            await api.login(username, password);
            router.navigate('/dashboard');
        } catch (error) {
            errorEl.textContent = error.message;
            errorEl.classList.remove('hidden');
        }
    });
}

// Dashboard Page
async function renderDashboard() {
    showLoading();

    try {
        const [user, transactionsData] = await Promise.all([
            api.getCurrentUser(),
            api.getTransactions(0, 10)
        ]);

        // Calculate statistics
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const totalAmount = transactionsData.transactions.reduce((sum, t) => sum + t.amount, 0);

        const monthAmount = transactionsData.transactions
            .filter(t => {
                const date = new Date(t.created_at);
                return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
            })
            .reduce((sum, t) => sum + t.amount, 0);

        const avgAmount = transactionsData.total > 0 ? totalAmount / transactionsData.total : 0;

        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="navbar">
                <div class="container navbar-content">
                    <div class="navbar-brand">Expense Tracker</div>
                    <ul class="navbar-menu">
                        <li><a href="#/dashboard" class="navbar-link active">Dashboard</a></li>
                        <li><a href="#/transactions" class="navbar-link">Transactions</a></li>
                        <li><a href="#" class="navbar-link" id="logout-btn">Logout</a></li>
                    </ul>
                </div>
            </div>
            <div class="container">
                <h2 class="mb-3">Welcome, ${user.username}!</h2>
                
                <div class="dashboard-grid">
                    <div class="stat-card">
                        <div class="stat-label">Spent This Month</div>
                        <div class="stat-value">$${monthAmount.toFixed(2)}</div>
                    </div>
                    <div class="stat-card" style="background: linear-gradient(135deg, #10b981, #059669);">
                        <div class="stat-label">Total Spent (All Time)</div>
                        <div class="stat-value">$${totalAmount.toFixed(2)}</div>
                    </div>
                    <div class="stat-card" style="background: linear-gradient(135deg, #f59e0b, #d97706);">
                        <div class="stat-label">Average Transaction</div>
                        <div class="stat-value">$${avgAmount.toFixed(2)}</div>
                    </div>
                </div>

                <div class="card">
                    <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                        <span>Recent Transactions</span>
                        <button class="btn btn-primary" id="quick-add-btn" style="font-size: 0.875rem; padding: 0.375rem 0.75rem;">+ Quick Add</button>
                    </div>
                    ${transactionsData.transactions.length > 0 ? `
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Merchant</th>
                                    <th>Amount</th>
                                    <th>Currency</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${transactionsData.transactions.map(t => `
                                    <tr>
                                        <td>${t.merchant}</td>
                                        <td>$${t.amount.toFixed(2)}</td>
                                        <td>${t.currency}</td>
                                        <td>${new Date(t.created_at).toLocaleDateString()}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                        <div class="text-center mt-2">
                            <a href="#/transactions" class="btn btn-primary">View All Transactions</a>
                        </div>
                    ` : '<p class="text-center" style="color: var(--text-secondary);">No transactions yet</p>'}
                </div>
            </div>
        `;

        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });

        document.getElementById('quick-add-btn').addEventListener('click', () => {
            openTransactionModal();
        });
    } catch (error) {
        showError('Failed to load dashboard: ' + error.message);
    }
}

// Transactions Page
async function renderTransactions() {
    showLoading();

    try {
        const transactionsData = await api.getTransactions();

        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="navbar">
                <div class="container navbar-content">
                    <div class="navbar-brand">Expense Tracker</div>
                    <ul class="navbar-menu">
                        <li><a href="#/dashboard" class="navbar-link">Dashboard</a></li>
                        <li><a href="#/transactions" class="navbar-link active">Transactions</a></li>
                        <li><a href="#" class="navbar-link" id="logout-btn">Logout</a></li>
                    </ul>
                </div>
            </div>
            <div class="container">
                <div class="card">
                    <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                        <span>All Transactions</span>
                        <button class="btn btn-primary" id="add-transaction-btn">Add Transaction</button>
                    </div>
                    
                    ${transactionsData.transactions.length > 0 ? `
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Merchant</th>
                                    <th>Amount</th>
                                    <th>Currency</th>
                                    <th>Description</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="transactions-tbody">
                                ${transactionsData.transactions.map(t => `
                                    <tr data-id="${t.id}">
                                        <td>${t.merchant}</td>
                                        <td>$${t.amount.toFixed(2)}</td>
                                        <td>${t.currency}</td>
                                        <td>${t.description || '-'}</td>
                                        <td>${new Date(t.created_at).toLocaleDateString()}</td>
                                        <td>
                                            <button class="btn btn-secondary edit-btn" style="margin-right: 0.5rem; padding: 0.25rem 0.5rem; font-size: 0.875rem;" data-id="${t.id}">Edit</button>
                                            <button class="btn btn-danger delete-btn" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;" data-id="${t.id}">Delete</button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    ` : '<p class="text-center" style="color: var(--text-secondary);">No transactions yet. Click "Add Transaction" to create one.</p>'}
                </div>
            </div>
        `;

        // Event listeners
        document.getElementById('logout-btn').addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });

        document.getElementById('add-transaction-btn').addEventListener('click', () => {
            openTransactionModal();
        });

        const tbody = document.getElementById('transactions-tbody');
        if (tbody) {
            tbody.addEventListener('click', async (e) => {
                const editBtn = e.target.closest('.edit-btn');
                const deleteBtn = e.target.closest('.delete-btn');

                if (editBtn) {
                    const id = editBtn.dataset.id;
                    const transaction = transactionsData.transactions.find(t => t.id == id);
                    if (transaction) {
                        openTransactionModal(transaction);
                    }
                } else if (deleteBtn) {
                    const id = deleteBtn.dataset.id;
                    confirmDelete(id);
                }
            });
        }
    } catch (error) {
        showError('Failed to load transactions: ' + error.message);
    }
}

function openTransactionModal(transaction = null) {
    const isEdit = !!transaction;
    const title = isEdit ? 'Edit Transaction' : 'New Transaction';

    const content = `
        <form id="transaction-form">
            <div class="form-group">
                <label class="form-label">Merchant</label>
                <input type="text" id="merchant" class="form-input" required value="${transaction ? transaction.merchant : ''}">
            </div>
            <div class="form-group">
                <label class="form-label">Amount</label>
                <input type="number" id="amount" class="form-input" step="0.01" required value="${transaction ? transaction.amount : ''}">
            </div>
            <div class="form-group">
                <label class="form-label">Currency</label>
                <select id="currency" class="form-input" required>
                    <option value="USD" ${transaction && transaction.currency === 'USD' ? 'selected' : ''}>USD</option>
                    <option value="EUR" ${transaction && transaction.currency === 'EUR' ? 'selected' : ''}>EUR</option>
                    <option value="GBP" ${transaction && transaction.currency === 'GBP' ? 'selected' : ''}>GBP</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Description</label>
                <input type="text" id="description" class="form-input" value="${transaction ? (transaction.description || '') : ''}">
            </div>
        </form>
    `;

    const footer = `
        <button class="btn btn-secondary" onclick="Modal.close()">Cancel</button>
        <button class="btn btn-primary" id="save-transaction-btn">${isEdit ? 'Save Changes' : 'Create'}</button>
    `;

    const modalContainer = Modal.show(title, content, footer);

    // Handle save
    modalContainer.querySelector('#save-transaction-btn').addEventListener('click', async () => {
        const form = document.getElementById('transaction-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const data = {
            merchant: document.getElementById('merchant').value,
            amount: parseFloat(document.getElementById('amount').value),
            currency: document.getElementById('currency').value,
            description: document.getElementById('description').value,
        };

        try {
            if (isEdit) {
                await api.updateTransaction(transaction.id, data);
                Toast.show('Transaction updated successfully');
            } else {
                await api.createTransaction(data);
                Toast.show('Transaction created successfully');
            }
            Modal.close();
            await renderTransactions();
        } catch (error) {
            Toast.show(error.message, 'error');
        }
    });
}

function confirmDelete(id) {
    const content = '<p>Are you sure you want to delete this transaction? This action cannot be undone.</p>';
    const footer = `
        <button class="btn btn-secondary" onclick="Modal.close()">Cancel</button>
        <button class="btn btn-danger" id="confirm-delete-btn">Delete</button>
    `;

    const modalContainer = Modal.show('Delete Transaction', content, footer);

    modalContainer.querySelector('#confirm-delete-btn').addEventListener('click', async () => {
        try {
            await api.deleteTransaction(id);
            Modal.close();
            Toast.show('Transaction deleted successfully');
            await renderTransactions();
        } catch (error) {
            Toast.show(error.message, 'error');
        }
    });
}

// Setup routes
router.addRoute('/login', renderLogin);
router.addRoute('/register', renderRegister);
router.addRoute('/dashboard', requireAuth(renderDashboard));
router.addRoute('/transactions', requireAuth(renderTransactions));
router.addRoute('/', () => {
    if (isAuthenticated()) {
        router.navigate('/dashboard');
    } else {
        router.navigate('/login');
    }
});
router.addRoute('/404', () => {
    showError('Page not found');
});
