Financial Habit Builder & Wealth Growth Tracker

Product Requirements Document (PRD) - Phase 1

1. Project Overview

Project Name: Financial Habit Builder & Wealth Growth Tracker

Type: Full-stack personal finance and habit tracking web application

Purpose: Help individuals build disciplined financial habits (regular saving, controlled spending, consistent investing) while tracking their wealth growth over time.

Target Users: Students and young professionals starting their financial journey, plus an Admin who manages the platform.

Most finance tools focus on budgeting. This platform focuses on habit building (streaks, reminders, challenges) together with wealth tracking (net worth, savings, investments), giving users both discipline and visible progress.

2. Problem Statement
Many individuals lack structured financial planning habits.
It is difficult to track overall wealth growth over time.
Existing apps (Mint, YNAB, Personal Capital) focus mostly on budgeting rather than habit building.
People struggle to stay consistent with saving and investing.
There is a lack of motivation and accountability in financial management.
3. Objectives
3.1 Primary Objectives
Help users build strong financial habits.
Track personal wealth growth over time.
Provide clear visualization of financial progress.
Encourage regular saving and investment behaviour.
Improve financial awareness and discipline.
3.2 Secondary Objectives
Provide savings goal tracking.
Offer habit reminders for financial activities.
Display progress through charts and dashboards.
Allow users to track investments and assets.
Provide motivational insights for wealth building.
4. Scope of Work (Phase 1)
4.1 In Scope
User registration and login
Financial profile and onboarding
Income and expense tracking
Financial habit tracking system with streaks
Savings goal management
Assets, liabilities and net worth tracking
Wealth growth dashboard and analytics
Reminders and in-app notifications
User feedback submission
Admin management panel
4.2 Out of Scope
Bank account integration
Automatic transaction tracking
Investment trading functionality
AI-based financial advisor
Native Android or iOS application
5. User Roles
5.1 User
Register, log in and manage profile
Add income and log daily expenses
Create habits and track completion streaks
Set and track savings goals
Manage assets and liabilities
View net worth growth and analytics
Receive reminders and submit feedback
5.2 Admin
Log in to the admin panel
View, block or delete users
Monitor platform usage
View habit and goal analytics
Review feedback and mark it open or resolved
6. Functional Requirements
6.1 User Module
Register and log in securely
Create personal financial profile (name, contact details, monthly income, financial goals)
Add income sources
Record daily expenses
Track financial habits (saving, budgeting, investing)
Set savings goals
Monitor overall financial progress
6.2 Expense and Income Tracking Module
Add income records
Log daily expenses
Categorize expenses (Food, Transport, Rent, Bills, Shopping, Health, Entertainment, Others)
Filter by date and category, and search records
View expense summaries
Generate monthly spending reports
6.3 Financial Habit Tracking Module
Create habits (for example: Save Rs. 100 daily, Track expenses daily, Invest monthly via SIP)
Set frequency: daily, weekly or monthly
Mark habit as done for the period
Track completion streaks (current and longest)
Receive reminders for pending habits
View habit performance and completion percentage
6.4 Wealth Growth Tracking Module
Track total savings
Track investments and assets (savings account, FD, stocks, mutual funds, gold, etc.)
Track liabilities (loans, credit card dues)
Net Worth = Total Assets - Total Liabilities
Display net worth growth over time using monthly snapshots
Provide charts and graphs
6.5 Savings Goal Module
Set goals (Emergency Fund, Vacation, Laptop, etc.) with target amount and target date
Add contributions to a goal
Display progress bar and percentage completion
6.6 Notification Module
In-app notification bell
Scheduled reminders for pending habits (cron jobs)
Goal milestone and streak messages
6.7 Admin Module
Manage users (view, block, delete)
Monitor platform usage
Generate analytics reports (active users, habit completion rate, average goal completion)
Handle user feedback and complaints with Open/Resolved status
7. Non-Functional Requirements
Security: Secure authentication using JWT, password hashing with bcrypt, protected routes, role-based access
Data Privacy: Encrypted passwords, HTTPS, input validation and sanitization, each user can access only their own data
Responsive Design: Mobile-friendly UI (360px, 768px, 1280px)
Performance: Fast dashboard loading using pagination and efficient queries
Reliability: Reliable data storage on MongoDB Atlas
Scalability: Modular architecture (models, controllers, routes) that can grow with users
Usability: Loading, empty and error states on every page; consistent Rs. currency formatting
8. Technology Stack
Layer	Technology
Frontend	React.js (Vite), HTML5, CSS3, JavaScript, Tailwind CSS, Recharts
Backend	Node.js with Express.js
Database	MongoDB Atlas with Mongoose
Authentication	JWT and bcrypt
Scheduling	node-cron
Deployment	Vercel (frontend), Render (backend)
9. Application Pages
Login / Register
Financial Dashboard
Expense Tracker (income and expenses)
Habit Tracker
Savings Goals
Wealth Analytics
Admin Panel
10. User Flow (High Level)
User registers or logs in
User creates financial profile
User adds income and expenses
User sets financial habits
User sets savings goals
User adds assets and liabilities
User tracks wealth growth on the dashboard
User monitors progress through charts and receives reminders
User can submit feedback
11. Admin Flow
Admin logs in with admin credentials
Admin manages users (view, block, delete)
Admin monitors financial tracking activity
Admin generates usage analytics
Admin handles feedback and issues (Open / Resolved)
12. Data Models
Collection	Key Fields
Users	name, email, password (hashed), phone, role, status, monthlyIncome, financialGoals, createdAt
Income	userId, source, amount, date, note
Expenses	userId, category, amount, date, note
Habits	userId, name, frequency, targetAmount, currentStreak, longestStreak, active
HabitLogs	habitId, userId, date, completed
Goals	userId, title, targetAmount, savedAmount, targetDate, status
Assets	userId, name, type, value, isLiability, updatedAt
NetWorthSnapshots	userId, month, totalAssets, totalLiabilities, netWorth
Feedback	userId, subject, message, status (open/resolved), createdAt
Notifications	userId, message, type, isRead, createdAt

Sample data (realistic): Salary Rs. 25,000; Rent Rs. 7,500; Groceries Rs. 3,200; SIP Rs. 2,000; Emergency Fund goal Rs. 50,000.

13. Key Performance Indicators (KPIs)
Number of active users
Habit completion rate
Average savings goal completion rate
User engagement rate
Monthly financial activity tracking
14. Assumptions and Constraints
Assumptions
Users manually track financial activities
Users are motivated to improve their financial habits
Users regularly check their financial dashboards
Constraints
Financial data accuracy depends on user inputs
No automatic bank integration in the initial phase
Financial insights are limited without real transaction data
15. Deliverables
Fully functional Financial Habit Builder platform
Income and expense tracking system
Wealth growth dashboard
Habit tracking feature
Admin management panel
Live deployed application link
Complete PRD document
16. Expected Impact
Improved financial discipline among users
Increased awareness of spending habits
Better savings and wealth growth tracking
Stronger financial decision-making
Long-term financial stability for users
17. Future Enhancements
Bank account integration
AI-based financial advice system
Investment portfolio tracking
Mobile application
Automated financial reports
18. Screenshots

To be added after development: Login, Dashboard, Expense Tracker, Habit Tracker, Savings Goals, Wealth Analytics, Admin Panel.