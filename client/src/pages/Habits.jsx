
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const initialForm = {
  title: "",
  description: "",
  category: "General",
  frequency: "Daily",
  targetAmount: 0,
};

function Habits() {
  const [habits, setHabits] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchHabits = async () => {
    try {
      const { data } = await api.get("/habits");
      setHabits(data.habits || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load habits.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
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
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        targetAmount: Number(form.targetAmount),
      };

      if (editingId) {
        await api.put(`/habits/${editingId}`, payload);
        setSuccess("Habit updated successfully.");
      } else {
        await api.post("/habits", payload);
        setSuccess("Habit created successfully.");
      }

      resetForm();
      await fetchHabits();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save habit.");
    }
  };

  const handleEdit = (habit) => {
    setEditingId(habit._id);
    setForm({
      title: habit.title,
      description: habit.description || "",
      category: habit.category,
      frequency: habit.frequency,
      targetAmount: habit.targetAmount || 0,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this habit?")) return;

    try {
      await api.delete(`/habits/${id}`);
      setSuccess("Habit deleted successfully.");
      await fetchHabits();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete habit.");
    }
  };

  const handleComplete = async (id) => {
    setError("");
    setSuccess("");

    try {
      await api.post(`/habits/${id}/complete`, {
        date: new Date().toISOString().slice(0, 10),
      });

      setSuccess("Great work! Habit completed for today.");
      await fetchHabits();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to complete habit.");
    }
  };

  const completedCount = habits.filter((habit) => habit.completedToday).length;
  const progress = habits.length
    ? Math.round((completedCount / habits.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Habit Management
            </h1>
            <p className="mt-2 text-gray-500">
              Build consistent financial habits, one day at a time.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="mb-8 rounded-2xl bg-green-600 p-6 text-white shadow-sm">
          <p className="text-sm text-green-100">Today's Progress</p>
          <h2 className="mt-2 text-3xl font-bold">
            {completedCount} / {habits.length} Habits Completed
          </h2>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-green-800">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-green-100">{progress}% completed</p>
        </div>

        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-3 text-red-600">{error}</p>
        )}

        {success && (
          <p className="mb-5 rounded-lg bg-green-50 p-3 text-green-700">
            {success}
          </p>
        )}

        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            {editingId ? "Update Habit" : "Create New Habit"}
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Habit title"
              required
              className="rounded-lg border border-gray-300 px-4 py-3"
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="rounded-lg border border-gray-300 px-4 py-3"
            >
              {["Saving", "Spending", "Investing", "General"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <select
              name="frequency"
              value={form.frequency}
              onChange={handleChange}
              className="rounded-lg border border-gray-300 px-4 py-3"
            >
              {["Daily", "Weekly", "Monthly"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <input
              type="number"
              name="targetAmount"
              min="0"
              value={form.targetAmount}
              onChange={handleChange}
              placeholder="Target amount (optional)"
              className="rounded-lg border border-gray-300 px-4 py-3"
            />

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Description (optional)"
              rows="3"
              className="rounded-lg border border-gray-300 px-4 py-3 sm:col-span-2"
            />

            <div className="flex gap-3 sm:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700"
              >
                {editingId ? "Update Habit" : "Add Habit"}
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

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            Your Habits
          </h2>

          {loading ? (
            <p className="text-gray-500">Loading habits...</p>
          ) : habits.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No habits yet. Create your first habit above!
            </p>
          ) : (
            <div className="space-y-4">
              {habits.map((habit) => (
                <div
                  key={habit._id}
                  className="rounded-xl border border-gray-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {habit.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {habit.category} · {habit.frequency}
                      </p>
                      {habit.description && (
                        <p className="mt-2 text-sm text-gray-600">
                          {habit.description}
                        </p>
                      )}
                      {habit.targetAmount > 0 && (
                        <p className="mt-2 text-sm text-gray-500">
                          Target: ₹{habit.targetAmount.toLocaleString("en-IN")}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-amber-600">
                        🔥 {habit.streak} day streak
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {habit.totalCompletions} total completions
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => handleComplete(habit._id)}
                      disabled={habit.completedToday}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                        habit.completedToday
                          ? "cursor-not-allowed bg-gray-400"
                          : "bg-green-600 hover:bg-green-700"
                      }`}
                    >
                      {habit.completedToday ? "Completed Today ✓" : "Mark Complete"}
                    </button>

                    <button
                      onClick={() => handleEdit(habit)}
                      className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(habit._id)}
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600"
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

export default Habits;
