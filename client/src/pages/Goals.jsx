
import { useEffect, useState } from "react";
import api from "../services/api";

const initialForm = {
  title: "",
  targetAmount: "",
  currentAmount: "0",
  deadline: "",
};

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const getStatus = (goal) => {
    if (goal.status === "completed") return "Completed";
    if (new Date(goal.deadline) < new Date()) return "Overdue";
    return "In Progress";
  };

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const response = await api.get("/goals");
      setGoals(response.data.goals || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        targetAmount: Number(form.targetAmount),
        currentAmount: Number(form.currentAmount),
      };

      if (editingId) {
        await api.put(`/goals/${editingId}`, payload);
      } else {
        await api.post("/goals", payload);
      }

      resetForm();
      await fetchGoals();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save goal.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (goal) => {
    setEditingId(goal._id);
    setForm({
      title: goal.title,
      targetAmount: String(goal.targetAmount),
      currentAmount: String(goal.currentAmount),
      deadline: new Date(goal.deadline).toISOString().slice(0, 10),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this goal?")) {
      return;
    }

    try {
      await api.delete(`/goals/${id}`);
      await fetchGoals();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete goal.");
    }
  };

  const handleContribution = async (goal) => {
    const remaining = goal.targetAmount - goal.currentAmount;
    const enteredAmount = window.prompt(
      `Enter contribution amount. Remaining: ${formatCurrency(remaining)}`
    );

    if (enteredAmount === null) return;

    const amount = Number(enteredAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Please enter a valid contribution amount.");
      return;
    }

    try {
      setError("");
      await api.post(`/goals/${goal._id}/contribute`, { amount });
      await fetchGoals();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add contribution.");
    }
  };

  const totalGoals = goals.length;
  const completedGoals = goals.filter(
    (goal) => goal.status === "completed"
  ).length;
  const totalTarget = goals.reduce(
    (sum, goal) => sum + goal.targetAmount,
    0
  );
  const totalSaved = goals.reduce(
    (sum, goal) => sum + goal.currentAmount,
    0
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b border-gray-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="text-2xl font-bold text-green-600">WealthTrack</h1>
          <a
            href="/dashboard"
            className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
          >
            Back to Dashboard
          </a>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <section className="mb-8">
          <p className="text-sm font-semibold text-green-600">
            YOUR FINANCIAL FUTURE
          </p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            Financial Goals
          </h2>
          <p className="mt-2 text-gray-500">
            Set meaningful targets, save consistently and track your progress.
          </p>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Goals", value: totalGoals },
            { label: "Completed Goals", value: completedGoals },
            { label: "Total Target", value: formatCurrency(totalTarget) },
            { label: "Total Saved", value: formatCurrency(totalSaved) },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <h3 className="mt-3 text-2xl font-bold text-gray-900">
                {item.value}
              </h3>
            </div>
          ))}
        </section>

        <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-xl font-bold text-gray-900">
            {editingId ? "Edit Financial Goal" : "Create a New Goal"}
          </h3>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Goal Title
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Buy a laptop"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Target Amount (₹)
              </label>
              <input
                type="number"
                name="targetAmount"
                value={form.targetAmount}
                onChange={handleChange}
                min="1"
                step="0.01"
                placeholder="50000"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Already Saved (₹)
              </label>
              <input
                type="number"
                name="currentAmount"
                value={form.currentAmount}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Target Deadline
              </label>
              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
                min={new Date().toISOString().slice(0, 10)}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 md:col-span-2">{error}</p>
            )}

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Goal"
                    : "Create Goal"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg bg-gray-100 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section>
          <h3 className="mb-5 text-xl font-bold text-gray-900">
            Your Financial Goals
          </h3>

          {loading ? (
            <p className="py-10 text-center text-gray-500">Loading goals...</p>
          ) : goals.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
              <h4 className="text-lg font-semibold text-gray-800">
                No financial goals yet
              </h4>
              <p className="mt-2 text-sm text-gray-500">
                Create your first goal and start tracking your savings.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {goals.map((goal) => {
                const progress = Math.min(
                  (goal.currentAmount / goal.targetAmount) * 100,
                  100
                );
                const status = getStatus(goal);

                return (
                  <article
                    key={goal._id}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="text-lg font-bold text-gray-900">
                          {goal.title}
                        </h4>
                        <p className="mt-1 text-sm text-gray-500">
                          Deadline: {new Date(goal.deadline).toLocaleDateString("en-IN")}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          status === "Completed"
                            ? "bg-green-100 text-green-700"
                            : status === "Overdue"
                              ? "bg-red-100 text-red-700"
                              : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <div className="mt-6 flex justify-between text-sm">
                      <span className="text-gray-500">Saved</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                      </span>
                    </div>

                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-green-500 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <p className="mt-2 text-right text-sm font-semibold text-green-700">
                      {progress.toFixed(1)}% completed
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {goal.status === "active" && (
                        <button
                          onClick={() => handleContribution(goal)}
                          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                        >
                          Add Money
                        </button>
                      )}

                      <button
                        onClick={() => handleEdit(goal)}
                        className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(goal._id)}
                        className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Goals;
