
import React, { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export default function PartnerRegistration({ onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    ownerName: "",
    email: "",
    phone: "",
    address: "",
    tenantType: "RESTAURANT",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handlePhoneChange = (e) => {
    const phone = e.target.value.replace(/\D/g, "").slice(0, 10);
    setForm((prev) => ({ ...prev, phone }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        venueName: form.name.trim(),
        name: form.ownerName.trim(),
        email: form.email.trim().toLowerCase(),
        contactNumber: `+91${form.phone}`,
        address: form.address.trim(),
        tenantType: form.tenantType,
      };

      const response = await fetch(`${API_URL}/registration`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Registration failed."
        );
      }

      if (onSuccess) {
        onSuccess(data);
      }
    } catch (err) {
      setError(err.message || "Unable to submit application.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-9">

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-blue-600">ATTEND</h1>
          <span className="text-sm text-orange-500 font-medium">
            Partner registration
          </span>
        </div>

        <h2 className="text-3xl font-bold text-slate-900">
          Bring better service to your restaurant.
        </h2>

        <p className="text-slate-500 mt-3 text-sm leading-6">
          Register your restaurant, café or food court with ATTEND.
          Our team will review your application.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-3">
              Business type
            </label>

            <div className="space-y-3">
              {[
                { value: "RESTAURANT", label: "Restaurant / Café / Food chain" },
                { value: "MALL_FOOD_COURT", label: "Mall food court" },
              ].map((item) => (
                <label
                  key={item.value}
                  className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer ${
                    form.tenantType === item.value
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="tenantType"
                    value={item.value}
                    checked={form.tenantType === item.value}
                    onChange={handleChange}
                    className="accent-blue-600"
                  />
                  <span className="text-sm font-medium text-slate-800">
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Business details
            </h3>

            <div>
              <label className="block text-sm text-slate-700 mb-2">
                Restaurant / Business name *
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={120}
                placeholder="Enter business name"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-700 mb-2">
                Owner name *
              </label>
              <input
                name="ownerName"
                value={form.ownerName}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={120}
                placeholder="Enter owner's full name"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-700 mb-2">
                Business email *
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                maxLength={254}
                placeholder="Enter business email"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-700 mb-2">
                Contact number *
              </label>

              <div className="flex">
                <span className="px-4 py-3 border border-r-0 border-slate-300 rounded-l-lg bg-slate-100">
                  +91
                </span>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handlePhoneChange}
                  required
                  maxLength={10}
                  inputMode="numeric"
                  placeholder="10-digit mobile number"
                  className="w-full rounded-r-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-700 mb-2">
                Business address *
              </label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                required
                maxLength={300}
                rows={3}
                placeholder="Enter complete business address"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none resize-none focus:border-blue-500"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-lg disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit application"}
          </button>

          <p className="text-xs text-center text-slate-400">
            Your application will be reviewed by the ATTEND team.
          </p>
        </form>
      </div>
    </div>
  );
}
