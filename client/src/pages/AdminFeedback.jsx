import { useEffect, useState } from "react";
import api from "../services/api";

const AdminFeedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/feedback/admin");
      setFeedbackList(response.data.feedback || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load feedback."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const response = await api.patch(
        `/feedback/admin/${id}/status`,
        { status }
      );

      setFeedbackList((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, status: response.data.feedback.status }
            : item
        )
      );

      setSuccess("Feedback status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update feedback."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const statusStyle = (status) => {
    const styles = {
      pending: "bg-amber-100 text-amber-700",
      reviewed: "bg-blue-100 text-blue-700",
      resolved: "bg-green-100 text-green-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const filteredFeedback =
    filter === "all"
      ? feedbackList
      : feedbackList.filter((item) => item.status === filter);

  const pendingCount = feedbackList.filter(
    (item) => item.status === "pending"
  ).length;

  const reviewedCount = feedbackList.filter(
    (item) => item.status === "reviewed"
  ).length;

  const resolvedCount = feedbackList.filter(
    (item) => item.status === "resolved"
  ).length;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-indigo-600">
              ADMIN PANEL
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Feedback Management
            </h1>
            <p className="mt-2 text-gray-500">
              Review user feedback and manage its status.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchFeedback}
              disabled={loading}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Refresh
            </button>

            <a
              href="/dashboard"
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700"
            >
              Dashboard
            </a>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <section className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Total Feedback",
              count: feedbackList.length,
              color: "text-gray-900",
            },
            {
              title: "Pending",
              count: pendingCount,
              color: "text-amber-600",
            },
            {
              title: "Reviewed",
              count: reviewedCount,
              color: "text-blue-600",
            },
            {
              title: "Resolved",
              count: resolvedCount,
              color: "text-green-600",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-gray-500">
                {card.title}
              </p>
              <h2 className={`mt-3 text-3xl font-bold ${card.color}`}>
                {card.count}
              </h2>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                User Submissions
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View feedback and change its status.
              </p>
            </div>

            <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
              {filteredFeedback.length} Records
            </span>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {["all", "pending", "reviewed", "resolved"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                  filter === status
                    ? "bg-indigo-600 text-white"
                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {status === "all" ? "All Feedback" : status}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="py-12 text-center text-gray-500">
              Loading feedback...
            </p>
          ) : filteredFeedback.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center">
              <h3 className="font-semibold text-gray-700">
                No feedback found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Feedback submissions will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredFeedback.map((item) => (
                <article
                  key={item._id}
                  className="rounded-xl border border-gray-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {item.subject}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {item.user?.name || "Unknown User"} Â·{" "}
                        {item.user?.email || "No email available"}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(item.status)}`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                    {item.message}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-sm font-semibold text-amber-500">
                        {"\u2605".repeat(item.rating || 0)}
                        <span className="ml-2 text-gray-500">
                          {item.rating || 0}/5
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Submitted: {formatDate(item.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor={`status-${item._id}`}
                        className="text-sm font-medium text-gray-600"
                      >
                        Update status:
                      </label>

                      <select
                        id={`status-${item._id}`}
                        value={item.status}
                        disabled={updatingId === item._id}
                        onChange={(e) =>
                          updateStatus(item._id, e.target.value)
                        }
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:opacity-50"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="resolved">Resolved</option>
                      </select>

                      {updatingId === item._id && (
                        <span className="text-xs text-gray-500">
                          Saving...
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminFeedback;
