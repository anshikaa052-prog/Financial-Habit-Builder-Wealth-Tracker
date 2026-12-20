
import { lazy, Suspense, useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import { Link } from "react-router-dom";
const InvestmentAnalytics = lazy(() => import("../components/InvestmentAnalytics"));

const Dashboard = () => {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState(user || {});
  const [summary, setSummary] = useState(null);
  const [netWorth, setNetWorth] = useState(null);
  const [investmentSummary, setInvestmentSummary] = useState(null);
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const results = await Promise.allSettled([
          api.get("/auth/profile"),
          api.get("/summary/monthly"),
          api.get("/net-worth/overview"),
          api.get("/investments"),
          api.get("/notifications"),
        ]);

        if (results[0].status === "fulfilled") {
          setProfile(results[0].value.data.user);
        }

        if (results[1].status === "fulfilled") {
          setSummary(results[1].value.data);
        } else {
          setSummaryError("Unable to load monthly financial summary.");
        }

        if (results[2].status === "fulfilled") {
          setNetWorth(results[2].value.data.summary);
        }

        if (results[3].status === "fulfilled") {
          setInvestmentSummary(results[3].value.data.summary);
          setInvestments(results[3].value.data.investments || []);
        }

        if (results[4].status === "fulfilled") {
          setUnreadCount(results[4].value.data.unreadCount || 0);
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
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Monthly Expenses",
      value: formatCurrency(totalExpenses),
      description: "Total spending this month",
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Net Savings",
      value: formatCurrency(netSavings),
      description: "Income minus expenses",
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Savings Rate",
      value: `${savingsRate}%`,
      description: "Percentage of income saved",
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
            <Link
              to="/notifications"
              className="relative rounded-lg border border-gray-200 px-3 py-2 text-lg hover:bg-gray-50"
              aria-label="Notifications"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>
              {unreadCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>
            <span className="hidden text-sm text-gray-600 sm:block">
              {user?.name}
            </span>

            <button
              onClick={logout}
              className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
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
                },
                {
                  title: "Savings Target",
                  value: formatCurrency(savingsTarget),
                  description: "Your monthly savings goal",
                },
                {
                  title: "Financial Goal",
                  value: profile?.financialGoal
                    ? profile.financialGoal.replaceAll("-", " ")
                    : "Not selected",
                  description: "Your primary financial goal",
                },
                {
                  title: "Risk Tolerance",
                  value: profile?.riskTolerance || "Not selected",
                  description: "Your investment risk preference",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>
                  <h3 className="mt-5 text-2xl font-bold capitalize text-gray-900">
                    {card.value}
                  </h3>
                  <p className="mt-2 text-xs text-gray-500">
                    {card.description}
                  </p>
                </div>
              ))}
            </section>

            {/* Monthly Summary */}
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
                      <p className="text-sm font-medium text-gray-500">
                        {card.title}
                      </p>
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

            {/* Savings and Expenses */}
            <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900">
                  Savings Overview
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Your actual savings compared with your target.
                </p>

                <div className="mt-7 flex justify-between text-sm">
                  <span className="text-gray-500">Actual Savings</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(netSavings)}
                  </span>
                </div>

                <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-green-500"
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
                  <p className="py-10 text-center text-gray-500">
                    No expenses yet. Your expense categories will appear here.
                  </p>
                ) : (
                  <div className="mt-6 space-y-5">
                    {categoryBreakdown.map((item) => {
                      const percentage =
                        totalExpenses > 0
                          ? (item.total / totalExpenses) * 100
                          : 0;

                      return (
                        <div key={item.category}>
                          <div className="mb-2 flex justify-between text-sm">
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

            {/* Net Worth Overview */}
            <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-green-600">
                    YOUR WEALTH
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-gray-900">
                    Net Worth Overview
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Your assets minus your remaining liabilities.
                  </p>
                </div>

                <Link
                  to="/net-worth"
                  className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
                >
                  Manage Net Worth ?
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-sm text-green-700">Total Assets</p>
                  <p className="mt-2 text-xl font-bold text-green-800">
                    {formatCurrency(netWorth?.totalAssets)}
                  </p>
                </div>

                <div className="rounded-xl bg-red-50 p-5">
                  <p className="text-sm text-red-700">Total Liabilities</p>
                  <p className="mt-2 text-xl font-bold text-red-800">
                    {formatCurrency(netWorth?.totalLiabilities)}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-sm text-blue-700">Net Worth</p>
                  <p className="mt-2 text-xl font-bold text-blue-800">
                    {formatCurrency(netWorth?.netWorth)}
                  </p>
                </div>
              </div>
            </section>

            {/* Investment Portfolio Overview */}
            <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-green-600">
                    INVESTMENT TRACKER
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-gray-900">
                    Investment Portfolio
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Track invested amount, current value and returns.
                  </p>
                </div>
                <Link
                  to="/investments"
                  className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
                >
                  Manage Investments
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-blue-50 p-5">
                  <p className="text-sm text-blue-700">Total Invested</p>
                  <p className="mt-2 text-xl font-bold text-blue-800">
                    {formatCurrency(investmentSummary?.totalInvested)}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-sm text-green-700">Current Value</p>
                  <p className="mt-2 text-xl font-bold text-green-800">
                    {formatCurrency(investmentSummary?.currentValue)}
                  </p>
                </div>

                <div className="rounded-xl bg-purple-50 p-5">
                  <p className="text-sm text-purple-700">Profit / Loss</p>
                  <p className="mt-2 text-xl font-bold text-purple-800">
                    {formatCurrency(investmentSummary?.profitLoss)}
                  </p>
                  <p className="mt-1 text-xs text-purple-700">
                    {Number(investmentSummary?.returnPercentage || 0).toFixed(2)}% return
                  </p>
                </div>
              </div>
            </section>

            {/* Investment Analytics Charts */}
            <Suspense fallback={<div className="mt-8 rounded-xl bg-white p-6 text-center text-sm text-gray-500">Loading investment analytics...</div>}> 
              <InvestmentAnalytics investments={investments} />
            </Suspense>

            {/* Management Links */}
            <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {[
                {
                  title: "Income Management",
                  description: "Add, view, edit and manage your income records.",
                  link: "/income",
                  button: "Manage Income ?",
                  color: "bg-green-600 hover:bg-green-700",
                },
                {
                  title: "Expense Management",
                  description: "Add, view, edit and manage your expenses.",
                  link: "/expense",
                  button: "Manage Expenses ?",
                  color: "bg-red-600 hover:bg-red-700",
                },
                {
                  title: "Habit Management",
                  description: "Create daily habits and track your consistency.",
                  link: "/habits",
                  button: "Manage Habits ?",
                  color: "bg-green-600 hover:bg-green-700",
                },
                {
                  title: "Financial Goals Management",
                  description: "Set savings targets and track your financial goals.",
                  link: "/goals",
                  button: "Manage Financial Goals ?",
                  color: "bg-blue-600 hover:bg-blue-700",
                },
                {
                  title: "Asset Management",
                  description: "Track cash, bank balance, stocks, gold and property.",
                  link: "/assets",
                  button: "Manage Assets ?",
                  color: "bg-green-600 hover:bg-green-700",
                },
                {
                  title: "User Feedback",
                  description: "Share your experience, suggestions and rate WealthTrack.",
                  link: "/feedback",
                  button: "Share Feedback",
                  color: "bg-amber-500 hover:bg-amber-600",
                },
                {
  title: "Financial Reports",
  description: "View income, expenses, savings and investment reports. Export your financial data as CSV.",
  link: "/reports",
  button: "View Financial Reports ?",
  color: "bg-purple-600 hover:bg-purple-700",
},
                ...(user?.role === "admin"
                  ? [
                      {
                        title: "Admin Feedback Management",
                        description: "Review user feedback and manage its status.",
                        link: "/admin/feedback",
                        button: "Manage User Feedback",
                        color: "bg-indigo-600 hover:bg-indigo-700",
                      },
                      {
                        title: "Admin User Management",
                        description: "View users, block accounts and manage registered users.",
                        link: "/admin/users",
                        button: "Manage Users",
                        color: "bg-blue-600 hover:bg-blue-700",
                      },
                      {
  title: "Admin Analytics",
  description:
    "Monitor user registrations, account status and growth trends.",
  link: "/admin/analytics",
  button: "View Analytics",
  color: "bg-purple-600 hover:bg-purple-700",
},
                    ]
                  : []),

              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-lg font-bold text-gray-900">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {card.description}
                  </p>
                  <Link
                    to={card.link}
                    className={`mt-5 inline-block rounded-lg px-5 py-3 text-sm font-semibold text-white ${card.color}`}
                  >
                    {card.button}
                  </Link>
                </div>
              ))}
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





