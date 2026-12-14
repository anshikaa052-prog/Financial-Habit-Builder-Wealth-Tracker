import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Onboarding() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    age: "",
    occupation: "",
    monthlyIncome: "",
    monthlySavingsTarget: "",
    financialGoal: "",
    riskTolerance: "",
    currency: "INR",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.put("/auth/profile", {
        ...formData,
        age: Number(formData.age),
        monthlyIncome: Number(formData.monthlyIncome),
        monthlySavingsTarget: Number(formData.monthlySavingsTarget),
      });

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Profile update failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-xl bg-white p-8 shadow">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">
          Complete Your Financial Profile
        </h1>

        <p className="mb-6 text-gray-500">
          Tell us about your financial goals.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="age"
            type="number"
            placeholder="Age"
            value={formData.age}
            onChange={handleChange}
            min="16"
            max="100"
            required
            className="w-full rounded-lg border p-3"
          />

          <input
            name="occupation"
            type="text"
            placeholder="Occupation"
            value={formData.occupation}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
          />

          <input
            name="monthlyIncome"
            type="number"
            placeholder="Monthly Income (₹)"
            value={formData.monthlyIncome}
            onChange={handleChange}
            min="0"
            required
            className="w-full rounded-lg border p-3"
          />

          <input
            name="monthlySavingsTarget"
            type="number"
            placeholder="Monthly Savings Target (₹)"
            value={formData.monthlySavingsTarget}
            onChange={handleChange}
            min="0"
            required
            className="w-full rounded-lg border p-3"
          />

          <select
            name="financialGoal"
            value={formData.financialGoal}
            onChange={handleChange}
            required
            className="w-full rounded-lg border p-3"
          >
            <option value="">Select Financial Goal</option>
            <option value="save-money">Save Money</option>
            <option value="build-emergency-fund">Build Emergency Fund</option>
            <option value="pay-off-debt">Pay Off Debt</option>
            <option value="invest">Invest</option>
            <option value="build-wealth">Build Wealth</option>
            <option value="other">Other</option>
          </select>

          <select
            name="riskTolerance"
            value={formData.riskTolerance}
            onChange={handleChange}
            required
            className="w-full rounded-lg border p-3"
          >
            <option value="">Select Risk Tolerance</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <select
            name="currency"
            value={formData.currency}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-600 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Financial Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Onboarding;