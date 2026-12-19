
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import api from "../services/api";

function AdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users/analytics");

      setAnalytics(response.data.analytics);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const statCards = analytics
    ? [
        {
          title: "Total Users",
          value: analytics.totalUsers,
          color: "bg-blue-100 text-blue-700",
        },
        {
          title: "Active Users",
          value: analytics.activeUsers,
          color: "bg-green-100 text-green-700",
        },
        {
          title: "Blocked Users",
          value: analytics.blockedUsers,
          color: "bg-red-100 text-red-700",
        },
        {
          title: "Admin Accounts",
          value: analytics.adminUsers,
          color: "bg-purple-100 text-purple-700",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600 font-medium">
          Loading analytics...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl shadow-sm">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="bg-green-600 text-white px-5 py-2 rounded-lg"
          >
            Try Again
          </button>
          <Link
            to="/dashboard"
            className="block mt-4 text-green-700"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
              Admin Analytics
            </h1>
            <p className="text-gray-500 mt-1">
              Monitor users and registration growth.
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              to="/admin/users"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              Manage Users
            </Link>

            <Link
              to="/dashboard"
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {/* User Statistics */}
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            User Statistics
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {statCards.map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <p className="text-gray-500 text-sm">
                  {card.title}
                </p>

                <p className="text-3xl font-bold text-gray-800 mt-3">
                  {card.value}
                </p>

                <span
                  className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-medium ${card.color}`}
                >
                  Accounts
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Registration Statistics */}
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            New Registrations
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                title: "Today",
                value: analytics.newUsersToday,
              },
              {
                title: "Last 7 Days",
                value: analytics.newUsersLast7Days,
              },
              {
                title: "Last 30 Days",
                value: analytics.newUsersLast30Days,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
              >
                <p className="text-gray-500">{item.title}</p>
                <p className="text-3xl font-bold text-green-600 mt-3">
                  {item.value}
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  New registrations
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Monthly Growth Chart */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 md:p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">
            Monthly Registration Growth
          </h2>

          <p className="text-sm text-gray-500 mb-6">
            Registration trends over the last 6 months.
          </p>

          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.monthlyRegistrations}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  stroke="#16A34A"
                  fill="#16A34A"
                  fillOpacity={0.18}
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Recent Users */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-lg font-semibold text-gray-800">
              Recently Registered Users
            </h2>

            <Link
              to="/admin/users"
              className="text-green-700 hover:underline text-sm font-medium"
            >
              View All Users
            </Link>
          </div>

          {analytics.recentUsers.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No users registered yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {analytics.recentUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="border-b last:border-0"
                    >
                      <td className="py-4 pr-4 font-medium text-gray-800">
                        {user.name}
                      </td>

                      <td className="py-4 pr-4 text-gray-600">
                        {user.email}
                      </td>

                      <td className="py-4 pr-4 capitalize">
                        {user.role}
                      </td>

                      <td className="py-4 pr-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            user.status === "blocked"
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {user.status || "active"}
                        </span>
                      </td>

                      <td className="py-4 text-gray-600 whitespace-nowrap">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

export default AdminAnalytics;
