import React, { useState } from "react";

// Registration Only — Intentionally excludes password and login fields
export default function RegistrationForm({
  customers = [],
  onRegistered,
  onTryApiRegister,
  apiConnected
}) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    shippingAddress: "",
    subscribeDrops: true
  });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: "", text: "" });

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      shippingAddress: form.shippingAddress.trim(),
      subscribeDrops: form.subscribeDrops
    };

    if (!payload.fullName || !payload.email || !payload.phone || !payload.city || !payload.shippingAddress) {
      setStatus({ type: "err", text: "Please complete all required delivery and contact fields." });
      return;
    }

    setSubmitting(true);
    try {
      if (apiConnected && onTryApiRegister) {
        const result = await onTryApiRegister(payload);
        if (result.ok) {
          setStatus({
            type: "ok",
            text: `Registration complete for ${result.customer.fullName} (${result.customer.email}). No login needed—you can now place orders directly from your cart.`
          });
          setForm({
            fullName: "",
            email: "",
            phone: "",
            city: "",
            shippingAddress: "",
            subscribeDrops: true
          });
          return;
        }
        if (result.status === 409) {
          setStatus({
            type: "err",
            text: "This email is already registered in Wano. Your existing profile has been activated for checkout."
          });
          return;
        }
      }

      // Standalone client-side registration with duplicate-email safety
      const duplicate = customers.find((c) => c.email.toLowerCase() === payload.email);
      if (duplicate) {
        setStatus({
          type: "err",
          text: "This email is already registered in Wano. Your existing profile has been activated—proceed directly to checkout."
        });
        onRegistered(duplicate, true);
        return;
      }

      const newCustomer = {
        _id: `CUST-${String(1001 + customers.length)}`,
        ...payload,
        registeredAt: new Date().toISOString()
      };
      onRegistered(newCustomer, false);
      setStatus({
        type: "ok",
        text: `Registration complete for ${newCustomer.fullName} (${newCustomer.email}). No login needed—you can now place orders directly from your cart.`
      });
      setForm({
        fullName: "",
        email: "",
        phone: "",
        city: "",
        shippingAddress: "",
        subscribeDrops: true
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="register-wrap">
      <div className="form-card">
        <div className="form-card-header">
          <span className="eyebrow-terracotta">Registration Only · No Login Required</span>
          <h2 className="editorial-heading form-title">Customer Registration</h2>
          <p className="form-subtitle">
            Register your contact and delivery details once to place orders and receive Wano drop
            alerts—no password or account login needed.
          </p>
        </div>

        <form className="reg-form" onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="regName">Full Name *</label>
              <input
                id="regName"
                required
                placeholder="e.g., Aman Gurung"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="regEmail">Email Address *</label>
              <input
                id="regEmail"
                required
                type="email"
                placeholder="e.g., aman@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="regPhone">Phone Number *</label>
              <input
                id="regPhone"
                required
                placeholder="+977 9841000000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="regCity">City *</label>
              <input
                id="regCity"
                required
                placeholder="e.g., Bharatpur"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="regAddress">Shipping Address *</label>
            <textarea
              id="regAddress"
              required
              rows="2"
              placeholder="Street, Ward No., Landmark"
              value={form.shippingAddress}
              onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.subscribeDrops}
              onChange={(e) => setForm({ ...form, subscribeDrops: e.target.checked })}
            />
            <span>Notify me about upcoming Wano seasonal drops and small-batch releases</span>
          </label>

          {status.text && (
            <div className={`inline-alert ${status.type === "ok" ? "alert-ok" : "alert-err"}`}>
              {status.text}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? "Saving Registration..." : "Complete Registration"}
          </button>
        </form>
      </div>
    </section>
  );
}
