# Expense Tracker Frontend

A vanilla JavaScript single-page application (SPA) for managing personal expenses.

## Features

- 🔐 User authentication (login/register)
- 📊 Dashboard with statistics
- 💰 Transaction management (create, view, delete)
- 📱 Responsive design
- 🚀 Fast and lightweight (no frameworks)

## Tech Stack

- **Vanilla JavaScript** (ES6+)
- **Vite** - Build tool
- **Nginx** - Production server
- **CSS3** - Modern styling

## Local Development

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8080`

### Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

## Docker Build

```bash
# Build Docker image
docker build -t expense-frontend:latest .

# Run container
docker run -p 8080:80 expense-frontend:latest
```

## Kubernetes Deployment

The frontend is deployed to Kubernetes alongside the backend:

```bash
# Deploy to Kubernetes
kubectl apply -f ../helm/templates/frontend-deployment.yaml

# Check deployment
kubectl get pods -n expense
kubectl get svc -n expense
```

## Project Structure

```
frontend/
├── src/
│   ├── css/
│   │   └── styles.css       # All styles
│   └── js/
│       ├── api.js           # API client
│       └── main.js          # App logic & routing
├── index.html               # Entry point
├── Dockerfile               # Multi-stage build
├── nginx.conf               # Nginx configuration
└── package.json
```

## API Integration

The frontend communicates with the backend API at `/api/v1/*`:

- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `GET /api/v1/auth/me` - Get current user
- `GET /api/v1/transactions` - List transactions
- `POST /api/v1/transactions` - Create transaction
- `DELETE /api/v1/transactions/{id}` - Delete transaction

## Environment Configuration

The API base URL is automatically detected:
- **Local**: `http://localhost:8080/api/v1`
- **Production**: `/api/v1` (same domain)

## Features

### Authentication
- JWT-based authentication
- Token stored in localStorage
- Auto-redirect on unauthorized

### Dashboard
- Total transactions count
- Total amount spent
- Average transaction amount
- Recent transactions list

### Transactions
- View all transactions
- Create new transactions
- Delete transactions
- Real-time updates

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

MIT
