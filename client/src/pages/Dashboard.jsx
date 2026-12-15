
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const Dashboard = () => {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState(user || {});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/profile");
        setProfile(response.data.user);
      } catch (error) {
        console.error("Profile fetch failed:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const monthlyIncome = Number(profile?.monthlyIncome || 0);
  const savingsTarget = Number(profile?.monthlySavingsTarget || 0);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: profile?.currency || "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const cards = [
    {
      title: "Monthly Income",
      value: formatCurrency(monthlyIncome),
      description: "Your planned monthly income",
      icon: "₹",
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
  ];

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
            Loading your financial profile...
          </p>
        ) : (
          <>
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => (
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

            <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
                <h3 className="text-lg font-bold text-gray-900">
                  Savings Overview
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Your monthly savings plan
                </p>

                <div className="mt-7">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      Monthly savings target
                    </span>

                    <span className="font-semibold text-gray-900">
                      {formatCurrency(savingsTarget)}
                    </span>
                  </div>

                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full w-0 rounded-full bg-green-500" />
                  </div>

                  <p className="mt-3 text-xs text-gray-500">
                    Start recording your savings to track your progress.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-green-600 p-6 text-white shadow-sm">
                <p className="text-sm text-green-100">
                  Your Wealth Journey
                </p>

                <h3 className="mt-3 text-2xl font-bold">
                  Small Steps, Big Growth!
                </h3>

                <p className="mt-3 text-sm leading-6 text-green-50">
                  Build consistent financial habits and work towards your
                  financial goals every day.
                </p>
              </div>
            </section>
              
<section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h3 className="text-lg font-bold text-gray-900">
        Income Management
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        Add, view, edit and manage your income records.
      </p>
    </div>

    <a
      href="/income"
      className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
    >
      Manage Income →
    </a>
  </div>

<section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
  <div className="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h3 className="text-lg font-bold text-gray-900">
        Expense Management
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        Add, view, edit and manage your expenses.
      </p>
    </div>

    <a
      href="/expense"
      className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
    >
      Manage Expenses →
    </a>
  </div>
</section>

</section>

            <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900">
                  Recent Activity
                </h3>

                <span className="text-xs text-gray-400">
                  Latest updates
                </span>
              </div>

              <div className="py-10 text-center">
                <p className="text-3xl">📊</p>

                <p className="mt-3 font-semibold text-gray-700">
                  No transactions yet
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Your income and expense activities will appear here.
                </p>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
