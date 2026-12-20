import { memo, useMemo } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const COLORS = [
  "#16A34A",
  "#2563EB",
  "#F59E0B",
  "#9333EA",
  "#EC4899",
  "#0891B2",
  "#EA580C",
  "#64748B",
];

const EMPTY_INVESTMENTS = [];

const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const InvestmentAnalytics = memo(({ investments = EMPTY_INVESTMENTS }) => {
  const {
    typeData,
    allocationData,
    performanceData,
    bestInvestment,
    totalProfitLoss,
  } = useMemo(() => {
    const typeMap = {};

    investments.forEach((item) => {
      const type = item.type || "Other";

      if (!typeMap[type]) {
        typeMap[type] = {
          type,
          invested: 0,
          currentValue: 0,
          profitLoss: 0,
        };
      }

      const invested = Number(item.investedAmount || 0);
      const current = Number(item.currentValue || 0);

      typeMap[type].invested += invested;
      typeMap[type].currentValue += current;
      typeMap[type].profitLoss += current - invested;
    });

    const typeData = Object.values(typeMap);

    const allocationData = typeData.filter(
      (item) => item.currentValue > 0
    );

    const performanceData = investments.map((item) => ({
      name:
        item.name?.length > 14
          ? `${item.name.slice(0, 14)}...`
          : item.name || "Investment",
      invested: Number(item.investedAmount || 0),
      currentValue: Number(item.currentValue || 0),
      profitLoss:
        Number(item.currentValue || 0) -
        Number(item.investedAmount || 0),
    }));

    const bestInvestment = [...investments]
      .map((item) => {
        const invested = Number(item.investedAmount || 0);
        const current = Number(item.currentValue || 0);

        return {
          ...item,
          profitLoss: current - invested,
          returnPercentage:
            invested > 0 ? ((current - invested) / invested) * 100 : 0,
        };
      })
      .sort((a, b) => b.returnPercentage - a.returnPercentage)[0];

    const totalCurrentValue = investments.reduce(
      (total, item) => total + Number(item.currentValue || 0),
      0
    );

    const totalInvested = investments.reduce(
      (total, item) => total + Number(item.investedAmount || 0),
      0
    );

    return {
      typeData,
      allocationData,
      performanceData,
      bestInvestment,
      totalProfitLoss: totalCurrentValue - totalInvested,
    };
  }, [investments]);

  if (investments.length === 0) {
    return (
      <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">
          Investment Analytics
        </h2>
        <p className="mt-3 py-8 text-center text-sm text-gray-500">
          Add investments to see your portfolio charts and performance analytics.
        </p>
      </section>
    );
  }

  return (
    <section className="mb-8 space-y-6">
      <div>
        <p className="text-sm font-semibold text-green-600">
          PORTFOLIO INSIGHTS
        </p>
        <h2 className="mt-1 text-2xl font-bold text-gray-900">
          Investment Analytics
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Understand your portfolio allocation and current performance.
        </p>
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Holdings</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {investments.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Portfolio Categories</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {typeData.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Overall Profit / Loss</p>
          <p
            className={`mt-2 text-2xl font-bold ${
              totalProfitLoss >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {currency(totalProfitLoss)}
          </p>
        </div>
      </div>

      {/* Allocation and Type Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900">
            Portfolio Allocation
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Distribution based on current investment value.
          </p>

          {allocationData.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-500">
              No current portfolio value available.
            </p>
          ) : (
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allocationData}
                    dataKey="currentValue"
                    nameKey="type"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(1)}%`
                    }
                  >
                    {allocationData.map((entry, index) => (
                      <Cell
                        key={entry.type}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => currency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900">
            Investment Type Distribution
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Invested amount compared with current value.
          </p>

          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={typeData}
                margin={{ top: 10, right: 10, left: 5, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" tick={{ fontSize: 10 }} />
                <YAxis
                  tickFormatter={(value) =>
                    value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value
                  }
                  tick={{ fontSize: 11 }}
                />
                <Tooltip formatter={(value) => currency(value)} />
                <Legend />
                <Bar
                  dataKey="invested"
                  name="Invested"
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="currentValue"
                  name="Current Value"
                  fill="#16A34A"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Individual Investment Performance */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900">
          Individual Investment Performance
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Compare invested amount and current value for each holding.
        </p>

        <div className="mt-5 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={performanceData}
              margin={{ top: 10, right: 15, left: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10 }}
                interval={0}
              />
              <YAxis
                tickFormatter={(value) =>
                  value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value
                }
                tick={{ fontSize: 11 }}
              />
              <Tooltip formatter={(value) => currency(value)} />
              <Legend />
              <Bar
                dataKey="invested"
                name="Invested"
                fill="#2563EB"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="currentValue"
                name="Current Value"
                fill="#16A34A"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Best Performing Investment */}
      {bestInvestment && (
        <div className="rounded-2xl border border-green-100 bg-green-50 p-6">
          <p className="text-sm font-semibold text-green-700">
            TOP PERFORMING HOLDING
          </p>
          <h3 className="mt-2 text-xl font-bold text-gray-900">
            {bestInvestment.name}
          </h3>
          <div className="mt-3 flex flex-wrap gap-6">
            <div>
              <p className="text-xs text-gray-500">Return</p>
              <p
                className={`mt-1 font-bold ${
                  bestInvestment.returnPercentage >= 0
                    ? "text-green-700"
                    : "text-red-700"
                }`}
              >
                {bestInvestment.returnPercentage.toFixed(2)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Profit / Loss</p>
              <p
                className={`mt-1 font-bold ${
                  bestInvestment.profitLoss >= 0
                    ? "text-green-700"
                    : "text-red-700"
                }`}
              >
                {currency(bestInvestment.profitLoss)}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
});

InvestmentAnalytics.displayName = "InvestmentAnalytics";

export default InvestmentAnalytics;
