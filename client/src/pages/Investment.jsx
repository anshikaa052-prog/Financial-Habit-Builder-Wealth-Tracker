
import { useEffect, useState } from "react";
import api from "../services/api";
import InvestmentAnalytics from "../components/InvestmentAnalytics";

const initialForm = {
  name: "",
  type: "Stocks",
  investedAmount: "",
  currentValue: "",
  units: "0",
  purchaseDate: new Date().toISOString().split("T")[0],
  platform: "",
  notes: "",
};

const initialTransaction = {
  investment: "",
  type: "Buy",
  amount: "",
  units: "0",
  transactionDate: new Date().toISOString().split("T")[0],
  notes: "",
};

const investmentTypes = [
  "Stocks",
  "Mutual Funds",
  "ETF",
  "Gold",
  "Fixed Deposit",
  "Bonds",
  "Crypto",
  "Other",
];

const Investment = () => {
  const [investments, setInvestments] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({});
  const [form, setForm] = useState(initialForm);
  const [transactionForm, setTransactionForm] = useState(initialTransaction);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value || 0));

  const fetchData = async () => {
    try {
      setError("");

      const [investmentResponse, transactionResponse] = await Promise.all([
        api.get("/investments"),
        api.get("/investments/transactions"),
      ]);

      setInvestments(investmentResponse.data.investments || []);
      setSummary(investmentResponse.data.summary || {});
      setTransactions(transactionResponse.data.transactions || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load investment data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleTransactionChange = (e) => {
    setTransactionForm({
      ...transactionForm,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        investedAmount: Number(form.investedAmount),
        currentValue: Number(form.currentValue),
        units: Number(form.units || 0),
      };

      if (editingId) {
        await api.put(`/investments/${editingId}`, payload);
        setSuccess("Investment updated successfully.");
      } else {
        await api.post("/investments", payload);
        setSuccess("Investment added successfully.");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save investment."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (investment) => {
    setEditingId(investment._id);

    setForm({
      name: investment.name,
      type: investment.type,
      investedAmount: investment.investedAmount,
      currentValue: investment.currentValue,
      units: investment.units || 0,
      purchaseDate: investment.purchaseDate
        ? new Date(investment.purchaseDate).toISOString().split("T")[0]
        : "",
      platform: investment.platform || "",
      notes: investment.notes || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this investment and its transactions?"
      )
    ) {
      return;
    }

    try {
      setError("");
      await api.delete(`/investments/${id}`);
      setSuccess("Investment deleted successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete investment."
      );
    }
  };

  const handleTransactionSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await api.post("/investments/transactions", {
        ...transactionForm,
        amount: Number(transactionForm.amount),
        units: Number(transactionForm.units || 0),
      });

      setTransactionForm(initialTransaction);
      setSuccess("Transaction recorded successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to record transaction."
      );
    }
  };

  const profitLoss = Number(summary.profitLoss || 0);
  const isProfit = profitLoss >= 0;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-green-600">
              WEALTH MANAGEMENT
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Investment Portfolio
            </h1>
            <p className="mt-2 text-gray-500">
              Track your investments, transactions and portfolio performance.
            </p>
          </div>

          <a
            href="/dashboard"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            Back to Dashboard
          </a>
        </div>

        {/* Messages */}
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

        {loading ? (
          <p className="py-12 text-center text-gray-500">
            Loading investment portfolio...
          </p>
        ) : (
          <>
            {/* Portfolio Summary */}
            <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  title: "Total Invested",
                  value: formatCurrency(summary.totalInvested),
                  color: "bg-blue-50 text-blue-700",
                },
                {
                  title: "Current Portfolio Value",
                  value: formatCurrency(summary.currentValue),
                  color: "bg-green-50 text-green-700",
                },
                {
                  title: "Profit / Loss",
                  value: formatCurrency(profitLoss),
                  color: isProfit
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700",
                },
                {
                  title: "Total Return",
                  value: `${Number(summary.returnPercentage || 0).toFixed(2)}%`,
                  color: isProfit
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <h2 className="mt-4 text-2xl font-bold text-gray-900">
                    {card.value}
                  </h2>
                  <span
                    className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${card.color}`}
                  >
                    {card.title === "Profit / Loss"
                      ? isProfit
                        ? "Positive"
                        : "Negative"
                      : "Portfolio"}
                  </span>
                </div>
              ))}
            </section>

            {/* Investment Analytics */}
            <InvestmentAnalytics investments={investments} />

            {/* Investment Form */}
            <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-gray-900">
                {editingId ? "Edit Investment" : "Add New Investment"}
              </h2>

              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-5 md:grid-cols-2"
              >
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Investment Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Reliance Industries"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Investment Type *
                  </label>
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                  >
                    {investmentTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Invested Amount (₹) *
                  </label>
                  <input
                    type="number"
                    name="investedAmount"
                    value={form.investedAmount}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                    placeholder="5000"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Current Value (₹) *
                  </label>
                  <input
                    type="number"
                    name="currentValue"
                    value={form.currentValue}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                    placeholder="5500"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Units
                  </label>
                  <input
                    type="number"
                    name="units"
                    value={form.units}
                    onChange={handleChange}
                    min="0"
                    step="any"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Purchase Date
                  </label>
                  <input
                    type="date"
                    name="purchaseDate"
                    value={form.purchaseDate}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Platform / Broker
                  </label>
                  <input
                    name="platform"
                    value={form.platform}
                    onChange={handleChange}
                    placeholder="e.g. Zerodha, Groww"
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

                <div className="flex flex-wrap gap-3 md:col-span-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update Investment"
                        : "Add Investment"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </section>

            {/* Investment List */}
            <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-gray-900">
                My Investments ({investments.length})
              </h2>

              {investments.length === 0 ? (
                <p className="py-10 text-center text-gray-500">
                  No investments added yet. Add your first investment above.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead>
                      <tr className="border-b bg-gray-50 text-gray-600">
                        <th className="p-3">Investment</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Invested</th>
                        <th className="p-3">Current Value</th>
                        <th className="p-3">Profit / Loss</th>
                        <th className="p-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {investments.map((item) => {
                        const difference =
                          Number(item.currentValue) -
                          Number(item.investedAmount);

                        return (
                          <tr key={item._id} className="border-b last:border-0">
                            <td className="p-3">
                              <p className="font-semibold text-gray-900">
                                {item.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {item.platform || "No platform"}
                              </p>
                            </td>
                            <td className="p-3">{item.type}</td>
                            <td className="p-3">
                              {formatCurrency(item.investedAmount)}
                            </td>
                            <td className="p-3">
                              {formatCurrency(item.currentValue)}
                            </td>
                            <td
                              className={`p-3 font-semibold ${
                                difference >= 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {formatCurrency(difference)}
                            </td>
                            <td className="p-3">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleEdit(item)}
                                  className="rounded-md bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(item._id)}
                                  className="rounded-md bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Transaction Form */}
            <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-gray-900">
                Record Buy / Sell Transaction
              </h2>

              {investments.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Add an investment first to record its transactions.
                </p>
              ) : (
                <form
                  onSubmit={handleTransactionSubmit}
                  className="grid grid-cols-1 gap-5 md:grid-cols-2"
                >
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Select Investment *
                    </label>
                    <select
                      name="investment"
                      value={transactionForm.investment}
                      onChange={handleTransactionChange}
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-3"
                    >
                      <option value="">Choose investment</option>
                      {investments.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Transaction Type *
                    </label>
                    <select
                      name="type"
                      value={transactionForm.type}
                      onChange={handleTransactionChange}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3"
                    >
                      <option value="Buy">Buy</option>
                      <option value="Sell">Sell</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Transaction Amount (₹) *
                    </label>
                    <input
                      type="number"
                      name="amount"
                      value={transactionForm.amount}
                      onChange={handleTransactionChange}
                      min="0.01"
                      step="0.01"
                      required
                      placeholder="1000"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Units
                    </label>
                    <input
                      type="number"
                      name="units"
                      value={transactionForm.units}
                      onChange={handleTransactionChange}
                      min="0"
                      step="any"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Transaction Date
                    </label>
                    <input
                      type="date"
                      name="transactionDate"
                      value={transactionForm.transactionDate}
                      onChange={handleTransactionChange}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Notes
                    </label>
                    <input
                      name="notes"
                      value={transactionForm.notes}
                      onChange={handleTransactionChange}
                      placeholder="Optional notes"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                    >
                      Save Transaction
                    </button>
                  </div>
                </form>
              )}
            </section>

            {/* Transaction History */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-gray-900">
                Transaction History ({transactions.length})
              </h2>

              {transactions.length === 0 ? (
                <p className="py-8 text-center text-gray-500">
                  No transactions recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead>
                      <tr className="border-b bg-gray-50 text-gray-600">
                        <th className="p-3">Date</th>
                        <th className="p-3">Investment</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Units</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((item) => (
                        <tr key={item._id} className="border-b last:border-0">
                          <td className="p-3">
                            {new Date(item.transactionDate).toLocaleDateString(
                              "en-IN"
                            )}
                          </td>
                          <td className="p-3 font-medium">
                            {item.investment?.name || "Investment deleted"}
                          </td>
                          <td className="p-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                item.type === "Buy"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              {item.type}
                            </span>
                          </td>
                          <td className="p-3 font-semibold">
                            {formatCurrency(item.amount)}
                          </td>
                          <td className="p-3">{item.units || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default Investment;
