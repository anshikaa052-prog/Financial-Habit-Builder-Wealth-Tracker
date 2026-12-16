
import { useEffect, useState } from "react";
import api from "../services/api";

const initialForm = {
  name: "",
  type: "Loan",
  totalAmount: "",
  remainingAmount: "",
  dueDate: "",
  notes: "",
};

const liabilityTypes = [
  "Loan",
  "Credit Card",
  "Mortgage",
  "Personal Loan",
  "Education Loan",
  "Other",
];

const NetWorth = () => {
  const [form, setForm] = useState(initialForm);
  const [liabilities, setLiabilities] = useState([]);
  const [summary, setSummary] = useState({
    totalAssets: 0,
    totalLiabilities: 0,
    netWorth: 0,
    assetCount: 0,
    liabilityCount: 0,
  });
  const [history, setHistory] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const fetchData = async () => {
    try {
      const [overviewResponse, liabilityResponse] = await Promise.all([
        api.get("/net-worth/overview"),
        api.get("/net-worth/liabilities"),
      ]);

      setSummary(overviewResponse.data.summary);
      setHistory(overviewResponse.data.history || []);
      setLiabilities(liabilityResponse.data.liabilities || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load net worth data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        totalAmount: Number(form.totalAmount),
        remainingAmount: Number(form.remainingAmount),
      };

      if (editingId) {
        await api.put(`/net-worth/liabilities/${editingId}`, payload);
        setMessage("Liability updated successfully.");
      } else {
        await api.post("/net-worth/liabilities", payload);
        setMessage("Liability added successfully.");
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save liability."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      type: item.type,
      totalAmount: String(item.totalAmount),
      remainingAmount: String(item.remainingAmount),
      dueDate: item.dueDate ? item.dueDate.slice(0, 10) : "",
      notes: item.notes || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this liability?")) {
      return;
    }

    try {
      await api.delete(`/net-worth/liabilities/${id}`);
      setMessage("Liability deleted successfully.");

      if (editingId === id) {
        setEditingId(null);
        setForm(initialForm);
      }

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete liability."
      );
    }
  };

  const handleSnapshot = async () => {
    try {
      setError("");
      setMessage("");

      await api.post("/net-worth/snapshot");
      setMessage("Today's net worth snapshot saved successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save snapshot."
      );
    }
  };

  const statCards = [
    {
      title: "Total Assets",
      value: formatCurrency(summary.totalAssets),
      color: "text-green-700",
      bg: "bg-green-50",
    },
    {
      title: "Total Liabilities",
      value: formatCurrency(summary.totalLiabilities),
      color: "text-red-700",
      bg: "bg-red-50",
    },
    {
      title: "Net Worth",
      value: formatCurrency(summary.netWorth),
      color: summary.netWorth >= 0 ? "text-blue-700" : "text-red-700",
      bg: "bg-blue-50",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-10 text-center text-gray-500">
        Loading net worth data...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-5 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <a
            href="/dashboard"
            className="text-sm font-semibold text-green-600 hover:text-green-700"
          >
            ← Back to Dashboard
          </a>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Net Worth Tracker
          </h1>

          <p className="mt-2 text-gray-500">
            Track your assets, liabilities and overall financial position.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Net Worth Summary */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-gray-500">
                {card.title}
              </p>

              <h2 className={`mt-4 text-2xl font-bold ${card.color}`}>
                {card.value}
              </h2>
            </div>
          ))}
        </section>

        <section className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Number of Assets</p>
            <h3 className="mt-2 text-2xl font-bold text-gray-900">
              {summary.assetCount}
            </h3>
            <a
              href="/assets"
              className="mt-4 inline-block text-sm font-semibold text-green-600"
            >
              Manage Assets →
            </a>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">Number of Liabilities</p>
            <h3 className="mt-2 text-2xl font-bold text-gray-900">
              {summary.liabilityCount}
            </h3>
          </div>
        </section>

        {/* Add / Edit Liability */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            {editingId ? "Edit Liability" : "Add New Liability"}
          </h2>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Liability Name
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Education Loan"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Liability Type
                </label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                >
                  {liabilityTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Original Amount (₹)
                </label>
                <input
                  type="number"
                  name="totalAmount"
                  value={form.totalAmount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Remaining Amount (₹)
                </label>
                <input
                  type="number"
                  name="remainingAmount"
                  value={form.remainingAmount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Due Date
                </label>
                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Notes
                </label>
                <input
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Optional notes"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Liability"
                    : "Add Liability"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(initialForm);
                  }}
                  className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-300"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Liability List */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Your Liabilities
          </h2>

          {liabilities.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              No liabilities added yet.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {liabilities.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-100 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-bold text-gray-900">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {item.type}
                    </p>
                    <p className="mt-2 text-sm text-gray-600">
                      Original: {formatCurrency(item.totalAmount)}
                    </p>
                    <p className="text-sm font-semibold text-red-600">
                      Remaining: {formatCurrency(item.remainingAmount)}
                    </p>
                    {item.dueDate && (
                      <p className="mt-1 text-xs text-gray-500">
                        Due: {new Date(item.dueDate).toLocaleDateString("en-IN")}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleEdit(item)}
                      className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Net Worth History */}
        <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Net Worth History
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Save a daily snapshot to track changes over time.
              </p>
            </div>

            <button
              onClick={handleSnapshot}
              className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Save Today's Snapshot
            </button>
          </div>

          {history.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              No history available. Save your first snapshot.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="p-3">Date</th>
                    <th className="p-3">Assets</th>
                    <th className="p-3">Liabilities</th>
                    <th className="p-3">Net Worth</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item._id} className="border-b last:border-0">
                      <td className="p-3">
                        {new Date(item.snapshotDate).toLocaleDateString("en-IN")}
                      </td>
                      <td className="p-3">
                        {formatCurrency(item.totalAssets)}
                      </td>
                      <td className="p-3 text-red-600">
                        {formatCurrency(item.totalLiabilities)}
                      </td>
                      <td className="p-3 font-semibold text-gray-900">
                        {formatCurrency(item.netWorth)}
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
};

export default NetWorth;
