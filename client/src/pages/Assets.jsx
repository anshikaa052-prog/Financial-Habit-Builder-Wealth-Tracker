
import { useEffect, useState } from "react";
import api from "../services/api";

const initialForm = {
  name: "",
  type: "Cash",
  purchaseValue: "0",
  currentValue: "",
  purchaseDate: new Date().toISOString().slice(0, 10),
  notes: "",
};

const assetTypes = [
  "Cash",
  "Bank",
  "Stocks",
  "Mutual Funds",
  "Gold",
  "Property",
  "Other",
];

const Assets = () => {
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const response = await api.get("/assets");
      setAssets(response.data.assets || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load assets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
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

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        purchaseValue: Number(form.purchaseValue),
        currentValue: Number(form.currentValue),
      };

      if (editingId) {
        await api.put(`/assets/${editingId}`, payload);
      } else {
        await api.post("/assets", payload);
      }

      resetForm();
      await fetchAssets();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save asset.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (asset) => {
    setEditingId(asset._id);
    setForm({
      name: asset.name,
      type: asset.type,
      purchaseValue: String(asset.purchaseValue),
      currentValue: String(asset.currentValue),
      purchaseDate: new Date(asset.purchaseDate).toISOString().slice(0, 10),
      notes: asset.notes || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this asset?")) {
      return;
    }

    try {
      await api.delete(`/assets/${id}`);
      await fetchAssets();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete asset.");
    }
  };

  const totalAssets = assets.reduce(
    (sum, asset) => sum + Number(asset.currentValue || 0),
    0
  );

  const totalPurchaseValue = assets.reduce(
    (sum, asset) => sum + Number(asset.purchaseValue || 0),
    0
  );

  const categorySummary = assetTypes
    .map((type) => ({
      type,
      total: assets
        .filter((asset) => asset.type === type)
        .reduce((sum, asset) => sum + Number(asset.currentValue || 0), 0),
      count: assets.filter((asset) => asset.type === type).length,
    }))
    .filter((item) => item.count > 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b border-gray-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="text-2xl font-bold text-green-600">WealthTrack</h1>
          <a
            href="/dashboard"
            className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
          >
            Back to Dashboard
          </a>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <section className="mb-8">
          <p className="text-sm font-semibold text-green-600">
            BUILD YOUR WEALTH
          </p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            Asset Management
          </h2>
          <p className="mt-2 text-gray-500">
            Track your cash, bank balance, investments, gold and property.
          </p>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {[
            { label: "Total Current Assets", value: formatCurrency(totalAssets) },
            { label: "Total Purchase Value", value: formatCurrency(totalPurchaseValue) },
            { label: "Number of Assets", value: assets.length },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <h3 className="mt-3 text-2xl font-bold text-gray-900">
                {item.value}
              </h3>
            </div>
          ))}
        </section>

        <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-xl font-bold text-gray-900">
            {editingId ? "Edit Asset" : "Add New Asset"}
          </h3>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-5 md:grid-cols-2"
          >
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Asset Name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Savings Account"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Asset Type
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              >
                {assetTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Purchase Value (₹)
              </label>
              <input
                type="number"
                name="purchaseValue"
                value={form.purchaseValue}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Current Value (₹)
              </label>
              <input
                type="number"
                name="currentValue"
                value={form.currentValue}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                placeholder="Enter current value"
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
                required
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
                placeholder="Optional details"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-500"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 md:col-span-2">{error}</p>
            )}

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Asset"
                    : "Add Asset"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg bg-gray-100 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-xl font-bold text-gray-900">
            Asset Category Breakdown
          </h3>

          {categorySummary.length === 0 ? (
            <p className="py-5 text-center text-sm text-gray-500">
              Add assets to see your category-wise summary.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categorySummary.map((item) => (
                <div key={item.type} className="rounded-xl bg-gray-50 p-4">
                  <p className="text-sm font-medium text-gray-500">{item.type}</p>
                  <p className="mt-2 text-xl font-bold text-gray-900">
                    {formatCurrency(item.total)}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {item.count} {item.count === 1 ? "asset" : "assets"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h3 className="mb-5 text-xl font-bold text-gray-900">
            Your Assets
          </h3>

          {loading ? (
            <p className="py-10 text-center text-gray-500">Loading assets...</p>
          ) : assets.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
              <h4 className="text-lg font-semibold text-gray-800">
                No assets added yet
              </h4>
              <p className="mt-2 text-sm text-gray-500">
                Add your first asset to start tracking your wealth.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {assets.map((asset) => (
                <article
                  key={asset._id}
                  className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-lg font-bold text-gray-900">
                        {asset.name}
                      </h4>
                      <p className="mt-1 text-sm text-gray-500">{asset.type}</p>
                    </div>
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      {asset.type}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Purchase Value</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {formatCurrency(asset.purchaseValue)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Current Value</p>
                      <p className="mt-1 font-semibold text-green-700">
                        {formatCurrency(asset.currentValue)}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-gray-500">
                    Purchase Date: {new Date(asset.purchaseDate).toLocaleDateString("en-IN")}
                  </p>

                  {asset.notes && (
                    <p className="mt-2 text-sm text-gray-600">{asset.notes}</p>
                  )}

                  <div className="mt-5 flex gap-2">
                    <button
                      onClick={() => handleEdit(asset)}
                      className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(asset._id)}
                      className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Assets;
