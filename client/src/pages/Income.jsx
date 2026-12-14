
import { useEffect, useState } from "react";
import api from "../services/api";

function Income() {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    source: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
  });

  const fetchIncomes = async () => {
    try {
      const { data } = await api.get("/income");
      setIncomes(data.incomes);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load incomes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({
      source: "",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      description: "",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const payload = {
        ...form,
        amount: Number(form.amount),
      };

      if (editingId) {
        await api.put(`/income/${editingId}`, payload);
      } else {
        await api.post("/income", payload);
      }

      resetForm();
      await fetchIncomes();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save income.");
    }
  };

  const handleEdit = (income) => {
    setEditingId(income._id);
    setForm({
      source: income.source,
      amount: income.amount,
      date: income.date.split("T")[0],
      description: income.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this income?")) {
      return;
    }

    try {
      await api.delete(`/income/${id}`);
      await fetchIncomes();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete income.");
    }
  };

  const totalIncome = incomes.reduce(
    (total, income) => total + income.amount,
    0
  );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Income Management
            </h1>
            <p className="mt-2 text-gray-500">
              Track and manage all your income sources.
            </p>
          </div>

          <a
            href="/dashboard"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Back to Dashboard
          </a>
        </div>

        <div className="mb-8 rounded-2xl bg-green-600 p-6 text-white shadow-sm">
          <p className="text-sm text-green-100">Total Income</p>
          <h2 className="mt-2 text-3xl font-bold">
            ₹{totalIncome.toLocaleString("en-IN")}
          </h2>
          <p className="mt-2 text-sm text-green-100">
            {incomes.length} income records
          </p>
        </div>

        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            {editingId ? "Update Income" : "Add New Income"}
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <input
              name="source"
              value={form.source}
              onChange={handleChange}
              placeholder="Income source"
              required
              className="rounded-lg border border-gray-300 px-4 py-3"
            />

            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              placeholder="Amount"
              required
              className="rounded-lg border border-gray-300 px-4 py-3"
            />

            <input
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              required
              className="rounded-lg border border-gray-300 px-4 py-3"
            />

            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Description (optional)"
              className="rounded-lg border border-gray-300 px-4 py-3"
            />

            <div className="flex gap-3 sm:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700"
              >
                {editingId ? "Update Income" : "Add Income"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-6 py-3"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-3 text-red-600">
            {error}
          </p>
        )}

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            Income History
          </h2>

          {loading ? (
            <p className="text-gray-500">Loading incomes...</p>
          ) : incomes.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No income records yet. Add your first income above.
            </p>
          ) : (
            <div className="space-y-4">
              {incomes.map((income) => (
                <div
                  key={income._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 p-4"
                >
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {income.source}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {new Date(income.date).toLocaleDateString("en-IN")}
                    </p>
                    {income.description && (
                      <p className="mt-1 text-sm text-gray-500">
                        {income.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-bold text-green-600">
                      +₹{income.amount.toLocaleString("en-IN")}
                    </span>

                    <button
                      onClick={() => handleEdit(income)}
                      className="text-sm font-medium text-blue-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(income._id)}
                      className="text-sm font-medium text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Income;
