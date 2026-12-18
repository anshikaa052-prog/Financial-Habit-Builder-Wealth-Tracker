import { useEffect, useState } from "react";
import api from "../services/api";

function Feedback() {
  const [form, setForm] = useState({
    subject: "",
    message: "",
    rating: 5,
  });

  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const response = await api.get("/feedback");
      setFeedbackList(response.data.feedback || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load feedback.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.subject.trim() || !form.message.trim()) {
      setError("Please enter both subject and message.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post("/feedback", {
        ...form,
        rating: Number(form.rating),
      });

      setFeedbackList((previous) => [
        response.data.feedback,
        ...previous,
      ]);

      setForm({ subject: "", message: "", rating: 5 });
      setSuccess("Thank you! Your feedback has been submitted.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit feedback.");
    } finally {
      setSubmitting(false);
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

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Feedback & Suggestions
            </h1>
            <p className="mt-2 text-gray-500">
              Share your experience and help us improve WealthTrack.
            </p>
          </div>

          <a
            href="/dashboard"
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            Back to Dashboard
          </a>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900">
              Share Your Feedback
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Tell us what you think about the application.
            </p>

            {error && (
              <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="Enter feedback subject"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Your Message
                </label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={5}
                  maxLength={2000}
                  placeholder="Write your suggestions or experience..."
                  className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Rate Your Experience
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, rating: star })
                      }
                      aria-label={`Rate ${star} out of 5`}
                      className={`text-3xl ${
                        star <= Number(form.rating)
                          ? "text-amber-400"
                          : "text-gray-300"
                      }`}
                    >
                      {"\u2605"}
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-500">
                    {form.rating}/5
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:col-span-3">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  My Feedback
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Track your submitted feedback.
                </p>
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">
                {feedbackList.length} Total
              </span>
            </div>

            {loading ? (
              <p className="py-12 text-center text-gray-500">
                Loading feedback...
              </p>
            ) : feedbackList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center">
                <div className="text-4xl">ÃƒÆ’Ã‚Â°Ãƒâ€¦Ã‚Â¸ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒâ€šÃ‚Â</div>
                <h3 className="mt-3 font-semibold text-gray-800">
                  No feedback submitted yet
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Your submitted feedback will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {feedbackList.map((item) => (
                  <article
                    key={item._id}
                    className="rounded-xl border border-gray-200 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {item.subject}
                        </h3>
                        <p className="mt-1 text-xs text-gray-400">
                          {new Date(item.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                      {item.message}
                    </p>

                    <p className="mt-3 text-amber-500">
                      {"\u2605".repeat(Number(item.rating || 0))}
                      <span className="ml-2 text-xs text-gray-400">
                        {item.rating}/5
                      </span>
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default Feedback;
