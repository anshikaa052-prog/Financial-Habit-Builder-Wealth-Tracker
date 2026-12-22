# Financial Habit Builder & Wealth Growth Tracker

A full-stack personal finance and habit tracking web application designed to help users manage income, expenses, savings goals, investments, assets, liabilities, and overall financial progress.

## Live Application

- **Frontend:** https://financial-habit-builder-wealth-trac.vercel.app/
- **Backend API:** https://financial-habit-builder-wealth-tracker.onrender.com
- **GitHub Repository:** https://github.com/anshikaa052-prog/Financial-Habit-Builder-Wealth-Tracker

## Project Overview

Financial Habit Builder & Wealth Growth Tracker helps students and young professionals develop better financial habits and monitor their wealth growth through a centralized dashboard.

Users can manually track their financial activities, monitor savings goals, manage investments, and view their net worth. Administrators can manage users, monitor platform analytics, and handle feedback.

## Key Features

### User Features
- Secure registration and login using JWT authentication.
- Financial profile and onboarding.
- Income and expense management.
- Financial habit tracking and completion streaks.
- Savings goal creation and contribution tracking.
- Asset and liability management.
- Net worth calculation and tracking.
- Investment portfolio and transaction management.
- Financial reports and analytics.
- In-app notifications.
- Feedback submission.
- Responsive user dashboard.

### Admin Features
- Admin dashboard and analytics.
- View and search registered users.
- Block and unblock user accounts.
- Delete user accounts.
- Monitor user registration statistics.
- View and manage user feedback.
- Update feedback status.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, HTML5, Tailwind CSS |
| UI & Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Security | Helmet, Express Rate Limit, Input Validation |
| API Communication | Axios |
| Routing | React Router |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## Project Structure

```text
Financial Habit Builder & Wealth Growth Tracker/
â”‚
â”œâ”€â”€ client/
â”‚   â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ context/
â”‚   â”‚   â”œâ”€â”€ pages/
â”‚   â”‚   â”œâ”€â”€ services/
â”‚   â”‚   â””â”€â”€ ...
â”‚   â”œâ”€â”€ .env.example
â”‚   â””â”€â”€ package.json
â”‚
â”œâ”€â”€ server/
â”‚   â”œâ”€â”€ config/
â”‚   â”œâ”€â”€ controllers/
â”‚   â”œâ”€â”€ middleware/
â”‚   â”œâ”€â”€ models/
â”‚   â”œâ”€â”€ routes/
â”‚   â”œâ”€â”€ .env.example
â”‚   â””â”€â”€ server.js
â”‚
â”œâ”€â”€ docs/
â”‚   â”œâ”€â”€ PRD.md
â”‚   â””â”€â”€ DAY25-QA-REPORT.md
â”‚
â””â”€â”€ README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB connection string
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/anshikaa052-prog/Financial-Habit-Builder-Wealth-Tracker.git
cd Financial-Habit-Builder-Wealth-Tracker
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
node server.js
```

Backend runs at `http://localhost:5000`.

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create `.env.local` using `.env.example` and configure:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
node .\node_modules\vite\bin\vite.js
```

Frontend runs at `http://localhost:5173`.

### 4. Production Build

From the client directory:

```bash
node .\node_modules\vite\bin\vite.js build
```

## API Overview

The backend provides REST API modules for:

| Module | Base Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Income | `/api/income` |
| Expenses | `/api/expense` |
| Monthly Summary | `/api/summary` |
| Habits | `/api/habits` |
| Savings Goals | `/api/goals` |
| Assets | `/api/assets` |
| Net Worth | `/api/net-worth` |
| Investments | `/api/investments` |
| Reports | `/api/reports` |
| Notifications | `/api/notifications` |
| Feedback | `/api/feedback` |
| User Management | `/api/users` |

## Security

- JWT-based authentication.
- Password hashing.
- Protected API routes.
- Role-based access control.
- User-specific data access.
- Helmet security headers.
- Rate limiting on authentication endpoints.
- Environment variables for sensitive configuration.

## Testing & Quality Assurance

The project underwent manual functional testing, including:

- Authentication and dashboard access.
- Income and expense operations.
- Habits and savings goals.
- Assets, liabilities, and net worth.
- Investment transactions.
- Reports and notifications.
- Feedback management.
- Admin analytics and user management.
- Input validation and access restrictions.
- Responsive layout checks.

See [Day 25 QA Report](docs/DAY25-QA-REPORT.md) for testing details.

**Note:** Testing was performed manually. Automated test coverage has not been established.

## Documentation

- [Product Requirements Document](docs/PRD.md)
- [QA Report](docs/DAY25-QA-REPORT.md)

## Future Enhancements

- Bank account integration.
- Automated transaction tracking.
- AI-powered financial insights.
- Native Android and iOS applications.
- Additional financial analytics.

## Author

Developed as a full-stack web development project using the MERN stack.

---

**Financial Habit Builder & Wealth Growth Tracker**

## Application Screenshots

### User Dashboard

![User Dashboard](docs/screenshots/user/dashboard.png)

![User Dashboard Details](docs/screenshots/user/dashboard-details-2.png)

![User Dashboard Additional Details](docs/screenshots/user/dashboard-details-3.png)

### User Modules

![Income Management](docs/screenshots/user/income.png)

![Expense Management](docs/screenshots/user/expense.png)

![Habit Tracking](docs/screenshots/user/habits.png)

![Savings Goals](docs/screenshots/user/goals.png)

![Assets and Net Worth](docs/screenshots/user/-%20assets-net-worth.png)

![Financial Reports Overview](docs/screenshots/user/reports.png)

![Financial Reports](docs/screenshots/user/reports2.png)

![User Feedback](docs/screenshots/user/-%20feedback.png)

### Admin Panel

![Admin Dashboard](docs/screenshots/admin/dashboard.png)

![Admin Dashboard Details](docs/screenshots/admin/dashboard-details-2.png)

![Admin Analytics](docs/screenshots/admin/analytics.png)

![Admin Analytics Additional View](docs/screenshots/admin/analytics-2.png)

![User Management](docs/screenshots/admin/users.png)

![Admin Feedback Management](docs/screenshots/admin/feedback.png)


