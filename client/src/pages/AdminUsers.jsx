import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, blocked: 0 });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setError("");
      const response = await api.get("/users");
      setUsers(response.data.users || []);
      setStats(response.data.stats || { total: 0, active: 0, blocked: 0 });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name?.toLowerCase().includes(search.toLowerCase()) ||
        user.email?.toLowerCase().includes(search.toLowerCase());

      const status = user.status || "active";
      const matchesFilter =
        filter === "all" ||
        (filter === "admin" && user.role === "admin") ||
        (filter === "active" && status === "active" && user.role !== "admin") ||
        (filter === "blocked" && status === "blocked");

      return matchesSearch && matchesFilter;
    });
  }, [users, search, filter]);

  const handleStatus = async (user) => {
    const nextStatus = user.status === "blocked" ? "active" : "blocked";
    const confirmed = window.confirm(
      `${nextStatus === "blocked" ? "Block" : "Unblock"} ${user.name}?`
    );
    if (!confirmed) return;

    try {
      setActionId(user._id);
      setError("");
      setSuccess("");
      const response = await api.patch(`/users/${user._id}/status`, {
        status: nextStatus,
      });
      setSuccess(response.data.message);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update account.");
    } finally {
      setActionId("");
    }
  };

  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Permanently delete ${user.name} and all associated financial records? This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      setActionId(user._id);
      setError("");
      setSuccess("");
      const response = await api.delete(`/users/${user._id}`);
      setSuccess(response.data.message);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete user.");
    } finally {
      setActionId("");
    }
  };

  const statCards = [
    { label: "Total Users", value: stats.total, color: "text-indigo-700" },
    { label: "Active Users", value: stats.active, color: "text-green-700" },
    { label: "Blocked Users", value: stats.blocked, color: "text-red-700" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-indigo-600">ADMIN PANEL</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">User Management</h1>
            <p className="mt-2 text-gray-600">View, manage and monitor registered users.</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchUsers}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-100"
            >
              Refresh
            </button>
            <Link
              to="/dashboard"
              className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
            >
              Dashboard
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          {statCards.map((card) => (
            <div key={card.label} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className={`mt-2 text-3xl font-bold ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-indigo-500"
          />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2"
          >
            <option value="all">All Accounts</option>
            <option value="active">Active Users</option>
            <option value="blocked">Blocked Users</option>
            <option value="admin">Admin Accounts</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
          {loading ? (
            <div className="p-10 text-center text-gray-500">Loading users...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-10 text-center text-gray-500">No users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.map((user) => {
                    const isAdmin = user.role === "admin";
                    const isBlocked = user.status === "blocked";
                    return (
                      <tr key={user._id} className="hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">{user.name}</p>
                          <p className="mt-1 text-gray-500">{user.email}</p>
                        </td>
                        <td className="px-5 py-4 capitalize text-gray-700">{user.role}</td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            isBlocked
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}>
                            {isBlocked ? "Blocked" : "Active"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-600">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
                        </td>
                        <td className="px-5 py-4">
                          {isAdmin ? (
                            <span className="text-xs font-medium text-gray-500">Protected admin account</span>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                disabled={actionId === user._id}
                                onClick={() => handleStatus(user)}
                                className={`rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                                  isBlocked ? "bg-green-600 hover:bg-green-700" : "bg-amber-600 hover:bg-amber-700"
                                }`}
                              >
                                {actionId === user._id ? "Please wait..." : isBlocked ? "Unblock" : "Block"}
                              </button>
                              <button
                                disabled={actionId === user._id}
                                onClick={() => handleDelete(user)}
                                className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminUsers;