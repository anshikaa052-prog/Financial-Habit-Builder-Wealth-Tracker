
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

const getToday = () => new Date().toISOString().split("T")[0];

const getMonthStart = () => {
  const date = new Date();
  return new Date(date.getFullYear(), date.getMonth(), 1)
    .toISOString()
    .split("T")[0];
};

const Reports = () => {
  const [startDate, setStartDate] = useState(getMonthStart());
  const [endDate, setEndDate] = useState(getToday());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value || 0));

  const fetchReport = useCallback(async (start = startDate, end = endDate) => {
    if (!start || !end) {
      setError("Please select both start and end dates.");
      return;
    }

    if (start > end) {
      setError("Start date cannot be after end date.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get("/reports", {
        params: { startDate: start, endDate: end },
      });

      setReport(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to generate financial report."
      );
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleExport = async () => {
    try {
      setExporting(true);
      setError("");

      const response = await api.get("/reports/export", {
        params: { startDate, endDate },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: "text/csv;charset=utf-8;" })
      );

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `financial-report-${startDate}-to-${endDate}.csv`
      );

      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Unable to export report. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const summary = report?.summary || {};
  const investmentSummary = report?.investmentSummary || {};

  const summaryCards = [
    {
      title: "Total Income",
      value: formatCurrency(summary.totalIncome),
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Total Expenses",
      value: formatCurrency(summary.totalExpenses),
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Net Savings",
      value: formatCurrency(summary.netSavings),
      color:
        Number(summary.netSavings || 0) >= 0
          ? "bg-blue-50 text-blue-700"
          : "bg-red-50 text-red-700",
    },
    {
      title: "Savings Rate",
      value: `${Number(summary.savingsRate || 0).toFixed(2)}%`,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  const records = [
    ...(report?.incomes || []).map((item) => ({
      id: `income-${item._id}`,
      type: "Income",
      name: item.source,
      category: "Income",
      amount: item.amount,
      date: item.date,
    })),
    ...(report?.expenses || []).map((item) => ({
      id: `expense-${item._id}`,
      type: "Expense",
      name: item.title,
      category: item.category,
      amount: item.amount,
      date: item.date,
    })),
    ...(report?.investments || []).map((item) => ({
      id: `investment-${item._id}`,
      type: "Investment",
      name: item.name,
      category: item.type,
      amount: item.investedAmount,
      date: item.purchaseDate,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-green-600">
              FINANCIAL INSIGHTS
            </p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Financial Reports
            </h1>
            <p className="mt-2 text-gray-500">
              Review your income, expenses, savings and investment performance.
            </p>
          </div>

          <a
            href="/dashboard"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            Back to Dashboard
          </a>
        </div>

        {/* Date Filters */}
        <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-bold text-gray-900">
            Select Report Period
          </h2>

          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                max={endDate || getToday()}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                max={getToday()}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              />
            </div>

            <button
              onClick={() => fetchReport()}
              disabled={loading}
              className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
            >
              {loading ? "Generating..." : "Generate Report"}
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => {
                const today = getToday();
                const first = getMonthStart();
                setStartDate(first);
                setEndDate(today);
                fetchReport(first, today);
              }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              This Month
            </button>

            <button
              onClick={() => {                const first = new Date();
                first.setDate(1);
                first.setMonth(first.getMonth() - 1);
                const last = new Date(new Date().getFullYear(), new Date().getMonth(), 0);
                const start = first.toISOString().split("T")[0];
                const end = last.toISOString().split("T")[0];
                setStartDate(start);
                setEndDate(end);
                fetchReport(start, end);
              }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Last Month
            </button>
          </div>
        </section>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-12 text-center text-gray-500">
            Generating your financial report...
          </p>
        ) : report ? (
          <>
            {/* Summary Cards */}
            <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {summaryCards.map((card) => (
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
                    Financial Summary
                  </span>
                </div>
              ))}
            </section>

            {/* Income vs Expense */}
            <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-6 text-xl font-bold text-gray-900">
                Income vs Expenses
              </h2>

              {Number(summary.totalIncome || 0) === 0 &&
              Number(summary.totalExpenses || 0) === 0 ? (
                <p className="py-8 text-center text-gray-500">
                  No income or expense records found for this period.
                </p>
              ) : (
                <div className="space-y-6">
                  {[
                    {
                      label: "Income",
                      amount: Number(summary.totalIncome || 0),
                      color: "bg-green-500",
                    },
                    {
                      label: "Expenses",
                      amount: Number(summary.totalExpenses || 0),
                      color: "bg-red-500",
                    },
                  ].map((item) => {
                    const max = Math.max(
                      Number(summary.totalIncome || 0),
                      Number(summary.totalExpenses || 0),
                      1
                    );

                    return (
                      <div key={item.label}>
                        <div className="mb-2 flex justify-between gap-3 text-sm">
                          <span className="font-medium text-gray-700">
                            {item.label}
                          </span>
                          <span className="font-bold text-gray-900">
                            {formatCurrency(item.amount)}
                          </span>
                        </div>
                        <div className="h-4 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{
                              width: `${(item.amount / max) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Expense Category Breakdown */}
            <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-gray-900">
                Expense Category Breakdown
              </h2>

              {report.categoryBreakdown?.length ? (
                <div className="space-y-4">
                  {report.categoryBreakdown.map((item) => (
                    <div
                      key={item._id || item.category}
                      className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-0"
                    >
                      <span className="font-medium text-gray-700">
                        {item._id || item.category || "Other"}
                      </span>
                      <span className="font-bold text-gray-900">
                        {formatCurrency(item.total || item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-center text-gray-500">
                  No expense categories found for this period.
                </p>
              )}
            </section>

            {/* Investment Summary */}
            <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-gray-900">
                Investment Report
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    title: "Total Invested",
                    value: investmentSummary.totalInvested,
                  },
                  {
                    title: "Current Value",
                    value: investmentSummary.currentValue,
                  },
                  {
                    title: "Profit / Loss",
                    value: investmentSummary.profitLoss,
                  },
                  {
                    title: "Investments",
                    value: investmentSummary.investmentCount || 0,
                    isCount: true,
                  },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl bg-gray-50 p-5">
                    <p className="text-sm text-gray-500">{item.title}</p>
                    <p className="mt-3 text-xl font-bold text-gray-900">
                      {item.isCount
                        ? item.value
                        : formatCurrency(item.value)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Date-wise Records */}
            <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Date-wise Financial Records
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {records.length} records in selected period
                  </p>
                </div>

                <button
                  onClick={handleExport}
                  disabled={exporting}
                  className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {exporting ? "Exporting..." : "Download CSV"}
                </button>
              </div>

              {records.length === 0 ? (
                <p className="py-10 text-center text-gray-500">
                  No financial records found for the selected period.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead>
                      <tr className="border-b bg-gray-50 text-gray-600">
                        <th className="p-3">Date</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Name</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((item) => (
                        <tr key={item.id} className="border-b last:border-0">
                          <td className="p-3">
                            {item.date
                              ? new Date(item.date).toLocaleDateString("en-IN")
                              : "-"}
                          </td>
                          <td className="p-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                item.type === "Income"
                                  ? "bg-green-50 text-green-700"
                                  : item.type === "Expense"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-blue-50 text-blue-700"
                              }`}
                            >
                              {item.type}
                            </span>
                          </td>
                          <td className="p-3 font-medium text-gray-900">
                            {item.name}
                          </td>
                          <td className="p-3 text-gray-600">
                            {item.category}
                          </td>
                          <td className="p-3 font-semibold text-gray-900">
                            {formatCurrency(item.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default Reports;





