
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const Dashboard = () => {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState(user || {});
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const results = await Promise.allSettled([
          api.get("/auth/profile"),
          api.get("/summary/monthly"),
        ]);

        if (results[0].status === "fulfilled") {
          setProfile(results[0].value.data.user);
        }

        if (results[1].status === "fulfilled") {
          setSummary(results[1].value.data);
        } else {
          setSummaryError("Unable to load monthly financial summary.");
          console.error("Summary fetch failed:", results[1].reason);
        }
      } catch (error) {
        console.error("Dashboard fetch failed:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: profile?.currency || "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const monthlyIncome = Number(profile?.monthlyIncome || 0);
  const savingsTarget = Number(profile?.monthlySavingsTarget || 0);

  const totalIncome = Number(summary?.summary?.totalIncome || 0);
  const totalExpenses = Number(summary?.summary?.totalExpenses || 0);
  const netSavings = Number(summary?.summary?.netSavings || 0);
  const savingsRate = Number(summary?.summary?.savingsRate || 0);

  const savingsProgress =
    savingsTarget > 0
      ? Math.min(Math.max((netSavings / savingsTarget) * 100, 0), 100)
      : 0;

  const financialCards = [
    {
      title: "Monthly Income",
      value: formatCurrency(totalIncome),
      description: "Actual income this month",
      icon: "💰",
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Monthly Expenses",
      value: formatCurrency(totalExpenses),
      description: "Total spending this month",
      icon: "💳",
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Net Savings",
      value: formatCurrency(netSavings),
      description: "Income minus expenses",
      icon: "🏦",
      color: netSavings >= 0
        ? "bg-blue-50 text-blue-700"
        : "bg-red-50 text-red-700",
    },
    {
      title: "Savings Rate",
      value: `${savingsRate}%`,
      description: "Percentage of income saved",
      icon: "📈",
      color: "bg-amber-50 text-amber-700",
    },
  ];

  const categoryBreakdown = summary?.categoryBreakdown || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="sticky top-0 z-10 border-b border-gray-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-2xl font-bold text-green-600">
            WealthTrack
          </h1>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-gray-600 sm:block">
              {user?.name}
            </span>

            <button
              onClick={logout}
              className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-8">
        <section className="mb-8">
          <p className="text-sm font-medium text-green-600">
            YOUR FINANCIAL OVERVIEW
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            Welcome back, {user?.name || "User"}!
          </h2>

          <p className="mt-2 text-gray-500">
            Track your money, build better habits and grow your wealth.
          </p>
        </section>

        {loading ? (
          <p className="py-10 text-center text-gray-500">
            Loading your financial dashboard...
          </p>
        ) : (
          <>
            {/* Profile Overview */}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  title: "Planned Monthly Income",
                  value: formatCurrency(monthlyIncome),
                  description: "Your expected monthly income",
                  icon: "💵",
                  color: "bg-green-50 text-green-700",
                },
                {
                  title: "Savings Target",
                  value: formatCurrency(savingsTarget),
                  description: "Your monthly savings goal",
                  icon: "🎯",
                  color: "bg-blue-50 text-blue-700",
                },
                {
                  title: "Financial Goal",
                  value: profile?.financialGoal
                    ? profile.financialGoal.replaceAll("-", " ")
                    : "Not selected",
                  description: "Your primary financial goal",
                  icon: "📈",
                  color: "bg-amber-50 text-amber-700",
                },
                {
                  title: "Risk Tolerance",
                  value: profile?.riskTolerance || "Not selected",
                  description: "Your investment risk preference",
                  icon: "🛡️",
                  color: "bg-purple-50 text-purple-700",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-500">
                      {card.title}
                    </p>

                    <span className={`rounded-xl p-3 ${card.color}`}>
                      {card.icon}
                    </span>
                  </div>

                  <h3 className="mt-5 text-2xl font-bold capitalize text-gray-900">
                    {card.value}
                  </h3>

                  <p className="mt-2 text-xs text-gray-500">
                    {card.description}
                  </p>
                </div>
              ))}
            </section>

            {/* Monthly Financial Summary */}
            <section className="mt-10">
              <div className="mb-5">
                <p className="text-sm font-medium text-green-600">
                  MONTHLY REPORT
                </p>

                <h3 className="mt-1 text-2xl font-bold text-gray-900">
                  {summary?.month || "Monthly"} Financial Summary
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Your actual income, expenses and savings.
                </p>
              </div>

              {summaryError ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  {summaryError}
                </div>
              ) : (
                <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {financialCards.map((card) => (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-500">
                          {card.title}
                        </p>

                        <span className={`rounded-xl p-3 ${card.color}`}>
                          {card.icon}
                        </span>
                      </div>

                      <h3 className="mt-5 text-2xl font-bold text-gray-900">
                        {card.value}
                      </h3>

                      <p className="mt-2 text-xs text-gray-500">
                        {card.description}
                      </p>
                    </div>
                  ))}
                </section>
              )}
            </section>

            {/* Savings Progress and Category Breakdown */}
            <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900">
                  Savings Overview
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Your actual savings compared with your target.
                </p>

                <div className="mt-7 flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    Actual Savings
                  </span>

                  <span className="font-semibold text-gray-900">
                    {formatCurrency(netSavings)}
                  </span>
                </div>

                <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-green-500 transition-all"
                    style={{ width: `${savingsProgress}%` }}
                  />
                </div>

                <div className="mt-3 flex justify-between text-xs text-gray-500">
                  <span>{savingsProgress.toFixed(0)}% of target</span>
                  <span>{formatCurrency(savingsTarget)}</span>
                </div>

                <p className="mt-5 text-sm text-gray-500">
                  {savingsTarget > 0
                    ? "Keep tracking your transactions to reach your savings target."
                    : "Set a monthly savings target in your financial profile to track your progress."}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900">
                  Category-wise Expenses
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  See where your money is going this month.
                </p>

                {categoryBreakdown.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-3xl">📊</p>
                    <p className="mt-3 font-semibold text-gray-700">
                      No expenses yet
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Your expense categories will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-5">
                    {categoryBreakdown.map((item) => {
                      const percentage =
                        totalExpenses > 0
                          ? (item.total / totalExpenses) * 100
                          : 0;

                      return (
                        <div key={item.category}>
                          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                            <span className="font-medium text-gray-700">
                              {item.category}
                            </span>

                            <span className="font-semibold text-gray-900">
                              {formatCurrency(item.total)}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                            <div
                              className="h-full rounded-full bg-red-400"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          <p className="mt-1 text-right text-xs text-gray-400">
                            {percentage.toFixed(1)}%
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Income and Expense Management */}
            <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900">
                  Income Management
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Add, view, edit and manage your income records.
                </p>

                <a
                  href="/income"
                  className="mt-5 inline-block rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                >
                  Manage Income →
                </a>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900">
                  Expense Management
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Add, view, edit and manage your expenses.
                </p>

                <a
                  href="/expense"
                  className="mt-5 inline-block rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Manage Expenses →
                </a>
              </div>
            </section>
               {/* Habit Management */}
<section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
  <h3 className="text-lg font-bold text-gray-900">
    Habit Management
  </h3>

  <p className="mt-1 text-sm text-gray-500">
    Create daily habits, track your consistency and build completion streaks.
  </p>

  <a
    href="/habits"
    className="mt-5 inline-block rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
  >
    Manage Habits →
  </a>
</section>
                  
{/* Financial Goals Management */}
<section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
  <h3 className="text-lg font-bold text-gray-900">
    Financial Goals Management
  </h3>

  <p className="mt-1 text-sm text-gray-500">
    Set savings targets, add contributions and track your financial goals.
  </p>

  <a
    href="/goals"
    className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
  >
    Manage Financial Goals →
  </a>


{/* Asset Management */}
<section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
  <h3 className="text-lg font-bold text-gray-900">
    Asset Management
  </h3>

  <p className="mt-1 text-sm text-gray-500">
    Track your cash, bank balance, stocks, mutual funds, gold and property.
  </p>

  <a
    href="/assets"
    className="mt-5 inline-block rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
  >
    Manage Assets →
  </a>
</section>

</section>

            {/* Wealth Journey */}
            <section className="mt-8 rounded-2xl bg-green-600 p-6 text-white shadow-sm">
              <p className="text-sm text-green-100">
                YOUR WEALTH JOURNEY
              </p>

              <h3 className="mt-3 text-2xl font-bold">
                Small Steps, Big Growth!
              </h3>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-green-50">
                Build consistent financial habits, monitor your spending
                and work towards your financial goals every day.
              </p>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
