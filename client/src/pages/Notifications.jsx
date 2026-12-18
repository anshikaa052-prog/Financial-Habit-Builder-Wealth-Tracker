import { useEffect, useState } from "react";
import api from "../services/api";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setError("");
      const response = await api.get("/notifications");
      setNotifications(response.data.notifications || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update notification.");
    }
  };

  const markAllAsRead = async () => {
    try {
      setActionLoading(true);
      await api.patch("/notifications/read-all");
      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update notifications.");
    } finally {
      setActionLoading(false);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete notification.");
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const typeColors = {
    expense: "bg-red-100 text-red-700",
    goal: "bg-green-100 text-green-700",
    income: "bg-blue-100 text-blue-700",
    habit: "bg-purple-100 text-purple-700",
    reminder: "bg-amber-100 text-amber-700",
    system: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b border-gray-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <a href="/dashboard" className="text-2xl font-bold text-green-600">
            WealthTrack
          </a>
          <a
            href="/dashboard"
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Back to Dashboard
          </a>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-5 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-green-600">
              STAY UPDATED
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Notifications
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              You have {unreadCount} unread notification(s).
            </p>
          </div>

          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || actionLoading}
            className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLoading ? "Updating..." : "Mark All as Read"}
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-12 text-center text-gray-500">
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="text-4xl">??</div>
            <h2 className="mt-4 text-xl font-bold text-gray-900">
              No notifications yet
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Updates about your expenses and financial goals will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((item) => (
              <div
                key={item._id}
                className={`rounded-2xl border bg-white p-5 shadow-sm ${
                  item.isRead
                    ? "border-gray-100"
                    : "border-green-200 bg-green-50/40"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-gray-900">
                        {item.title}
                      </h2>
                      {!item.isRead && (
                        <span className="h-2 w-2 rounded-full bg-green-500" />
                      )}
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          typeColors[item.type] || typeColors.system
                        }`}
                      >
                        {item.type}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-gray-600">
                      {item.message}
                    </p>
                    <p className="mt-3 text-xs text-gray-400">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {!item.isRead && (
                      <button
                        onClick={() => markAsRead(item._id)}
                        className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
                      >
                        Mark as Read
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(item._id)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Notifications;
