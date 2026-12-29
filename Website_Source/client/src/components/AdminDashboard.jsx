import React, { useState } from "react";
import { formatPrice, getCategoryName } from "../data/seedData";

const ORDER_STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

export default function AdminDashboard({
  products,
  customers,
  orders,
  onAddProduct,
  onUpdateOrderStatus
}) {
  const [activeTab, setActiveTab] = useState("products");
  const [form, setForm] = useState({
    productName: "",
    categoryName: "Hoodies",
    basePrice: "",
    fabricDetails: "",
    description: ""
  });

  function handleCreateProduct(e) {
    e.preventDefault();
    if (!form.productName.trim() || !form.basePrice) return;
    const categoryName = form.categoryName;
    const mainImageUrl =
      categoryName === "Tees"
        ? "/images/tee.jpg"
        : categoryName === "Trousers"
          ? "/images/trousers.jpg"
          : "/images/hoodie.jpg";

    onAddProduct({
      productName: form.productName.trim(),
      categoryName,
      basePrice: Number(form.basePrice),
      fabricDetails: form.fabricDetails.trim() || "Heavyweight Organic Cotton Blend",
      description:
        form.description.trim() || "Limited small-batch Wano essential built for everyday movement.",
      mainImageUrl,
      variants: [
        { size: "S", color: "Charcoal Ink", stockQuantity: 5, previewImageUrl: mainImageUrl },
        { size: "M", color: "Charcoal Ink", stockQuantity: 8, previewImageUrl: mainImageUrl },
        { size: "L", color: "Charcoal Ink", stockQuantity: 6, previewImageUrl: mainImageUrl },
        { size: "XL", color: "Charcoal Ink", stockQuantity: 3, previewImageUrl: mainImageUrl }
      ]
    });

    setForm({
      productName: "",
      categoryName: "Hoodies",
      basePrice: "",
      fabricDetails: "",
      description: ""
    });
  }

  return (
    <section className="admin-section">
      <div className="admin-header">
        <div>
          <span className="eyebrow-terracotta">Brand Operations</span>
          <h2 className="editorial-heading form-title">Admin Dashboard</h2>
        </div>

        <div className="admin-stats">
          <div className="stat-card">
            <span className="stat-label">Active Products</span>
            <strong className="stat-value">{products.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Registered Customers</span>
            <strong className="stat-value">{customers.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Orders</span>
            <strong className="stat-value">{orders.length}</strong>
          </div>
        </div>
      </div>

      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeTab === "products" ? "active" : ""}`}
          onClick={() => setActiveTab("products")}
        >
          Products &amp; Inventory
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === "customers" ? "active" : ""}`}
          onClick={() => setActiveTab("customers")}
        >
          Registered Customers ({customers.length})
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          Customer Orders ({orders.length})
        </button>
      </div>

      {activeTab === "products" && (
        <div className="admin-products-grid">
          <div className="admin-panel">
            <h3 className="panel-title">Add New Garment</h3>
            <form className="admin-form" onSubmit={handleCreateProduct}>
              <div className="field">
                <label htmlFor="prodName">Product Name *</label>
                <input
                  id="prodName"
                  required
                  placeholder="e.g., Wano Boxy Workshirt"
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="prodCat">Category</label>
                  <select
                    id="prodCat"
                    value={form.categoryName}
                    onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                  >
                    <option value="Hoodies">Hoodies</option>
                    <option value="Tees">Tees</option>
                    <option value="Trousers">Trousers</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="prodPrice">Price (NPR) *</label>
                  <input
                    id="prodPrice"
                    required
                    type="number"
                    min="1"
                    placeholder="2800"
                    value={form.basePrice}
                    onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="prodFabric">Fabric Specs</label>
                <input
                  id="prodFabric"
                  placeholder="e.g., 310 GSM Brushed Cotton Twill"
                  value={form.fabricDetails}
                  onChange={(e) => setForm({ ...form, fabricDetails: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="prodDesc">Description</label>
                <textarea
                  id="prodDesc"
                  rows="2"
                  placeholder="Structured boxy silhouette with dropped shoulders."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full">
                Add to Catalog
              </button>
            </form>
          </div>

          <div className="admin-panel table-scroll">
            <h3 className="panel-title">Active Clothing Inventory</h3>
            <table className="wano-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Total Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const totalStock = p.variants.reduce((sum, v) => sum + (v.stockQuantity || 0), 0);
                  return (
                    <tr key={p._id}>
                      <td>
                        <div className="table-product">
                          <img src={p.mainImageUrl} alt={p.productName} />
                          <div>
                            <p className="strong-soft">{p.productName}</p>
                            <p className="table-sub">{p.variants.length} variants</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="pill-badge">{getCategoryName(p)}</span>
                      </td>
                      <td className="text-terracotta strong-soft">{formatPrice(p.basePrice)}</td>
                      <td>
                        <span className={`stock-chip ${totalStock > 0 ? "ok" : "out"}`}>
                          {totalStock > 0 ? `${totalStock} units` : "Sold Out"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "customers" && (
        <div className="admin-panel table-scroll">
          <h3 className="panel-title">Registered Customers (Registration Only)</h3>
          <table className="wano-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>City / Address</th>
                <th>Drop Alerts</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="table-empty">
                    No customers registered yet.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c._id}>
                    <td className="strong-soft">{c.fullName}</td>
                    <td>{c.email}</td>
                    <td>{c.phone}</td>
                    <td>
                      {c.shippingAddress}, {c.city}
                    </td>
                    <td>
                      <span className={`stock-chip ${c.subscribeDrops ? "ok" : "muted"}`}>
                        {c.subscribeDrops ? "Subscribed" : "No"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="admin-panel table-scroll">
          <h3 className="panel-title">Customer Orders</h3>
          <table className="wano-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="table-empty">
                    No orders placed yet. Add items to the cart and submit an order to see it here.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id}>
                    <td className="strong-soft">{o._id}</td>
                    <td>
                      <p className="strong-soft">{o.customerName}</p>
                      <p className="table-sub">{o.customerEmail}</p>
                    </td>
                    <td>
                      {o.items
                        .map((i) => `${i.productName} (${i.size}) × ${i.quantity}`)
                        .join(", ")}
                    </td>
                    <td className="text-terracotta strong-soft">{formatPrice(o.totalAmount)}</td>
                    <td>
                      <select
                        className="status-select"
                        value={o.orderStatus}
                        onChange={(e) => onUpdateOrderStatus(o._id, e.target.value)}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
