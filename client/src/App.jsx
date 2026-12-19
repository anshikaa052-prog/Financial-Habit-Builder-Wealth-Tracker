import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Onboarding from "./pages/Onboarding";
import Income from "./pages/Income";
import Expense from "./pages/Expense";
import Habits from "./pages/Habits";
import Goals from "./pages/Goals";
import Assets from "./pages/Assets";
import NetWorth from "./pages/NetWorth";
import Investment from "./pages/Investment";
import Reports from "./pages/Reports";
import Notifications from "./pages/Notifications";
import Feedback from "./pages/Feedback";
import AdminFeedback from "./pages/AdminFeedback";
import AdminUsers from "./pages/AdminUsers";
import AdminAnalytics from "./pages/AdminAnalytics";

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/income" element={<Income />} />
        <Route path="/expense" element={<Expense />} />
        <Route path="/habits" element={<Habits />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/assets" element={<Assets />} />
        <Route path="/net-worth" element={<NetWorth />} />
        <Route path="/investments" element={<Investment />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/feedback" element={<Feedback />} />

        <Route element={<AdminRoute />}>
          <Route
            path="/admin/feedback"
            element={<AdminFeedback />}
          />
          <Route
            path="/admin/users"
            element={<AdminUsers />}
          />
          <Route
             path="/admin/analytics"
             element={<AdminAnalytics />}
/>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
