import React, { useEffect, useMemo, useRef, useState } from "react";
import ItemPreviewModal from "./components/ItemPreviewModal";
import RegistrationForm from "./components/RegistrationForm";
import CartDrawer from "./components/CartDrawer";
import OrderReceiptModal from "./components/OrderReceiptModal";
import AdminDashboard from "./components/AdminDashboard";
import {
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  formatPrice,
  getCategoryName
} from "./data/seedData";

const STORAGE_KEYS = {
  products: "wano_products_v1",
  customers: "wano_customers_v1",
  orders: "wano_orders_v1",
  activeCustomerId: "wano_active_customer_id_v1"
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState("shop");
  const [products, setProducts] = useState(() => readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS));
  const [customers, setCustomers] = useState(() => readStorage(STORAGE_KEYS.customers, INITIAL_CUSTOMERS));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS));
  const [activeCustomerId, setActiveCustomerId] = useState(() =>
    readStorage(STORAGE_KEYS.activeCustomerId, null)
  );
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState(null);
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [toast, setToast] = useState("");
  const [apiConnected, setApiConnected] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  const catalogRef = useRef(null);
  const toastTimerRef = useRef(null);

  function showToast(msg) {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 3000);
  }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
    } catch {}
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activeCustomerId, JSON.stringify(activeCustomerId));
    } catch {}
  }, [activeCustomerId]);

  // Attempt optional live backend connection; silently keep standalone seed state if unavailable (e.g. Vercel)
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);

    fetch("/api/products", { signal: controller.signal })
      .then(async (res) => {
        clearTimeout(timer);
        if (!res.ok) return;
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("application/json")) return;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
          setApiConnected(true);
        }
      })
      .catch(() => {
        clearTimeout(timer);
      });

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const activeCustomer = useMemo(
    () => customers.find((c) => c._id === activeCustomerId) || null,
    [customers, activeCustomerId]
  );

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      const cat = getCategoryName(p);
      const catOk = selectedCategory === "All" || cat === selectedCategory;
      const sizeOk =
        selectedSize === "All" ||
        p.variants.some((v) => v.size === selectedSize && v.stockQuantity > 0);
      const q = searchQuery.trim().toLowerCase();
      const searchOk =
        !q ||
        p.productName.toLowerCase().includes(q) ||
        p.fabricDetails.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q);
      return catOk && sizeOk && searchOk;
    });

    if (sortBy === "price-asc") list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    if (sortBy === "price-desc") list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    return list;
  }, [products, selectedCategory, selectedSize, searchQuery, sortBy]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  function addToCart(product, variant) {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === product._id && i.size === variant.size && i.color === variant.color
      );
      if (idx >= 0) {
        if (prev[idx].quantity >= variant.stockQuantity) {
          showToast("Maximum available stock already in cart.");
          return prev;
        }
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [
        ...prev,
        {
          productId: product._id,
          productName: product.productName,
          imageUrl: variant.previewImageUrl || product.mainImageUrl,
          size: variant.size,
          color: variant.color,
          quantity: 1,
          unitPrice: product.basePrice
        }
      ];
    });
    setPreviewProduct(null);
    showToast(`Added ${product.productName} (${variant.size}) to cart.`);
  }

  function updateCartQty(idx, delta) {
    setCart((prev) => {
      const copy = [...prev];
      const item = copy[idx];
      if (!item) return prev;
      const nextQty = item.quantity + delta;
      if (nextQty <= 0) {
        copy.splice(idx, 1);
        return copy;
      }
      const product = products.find((p) => p._id === item.productId);
      const variant = product?.variants.find(
        (v) => v.size === item.size && v.color === item.color
      );
      if (variant && nextQty > variant.stockQuantity) {
        showToast("No additional stock available for this size.");
        return prev;
      }
      copy[idx] = { ...item, quantity: nextQty };
      return copy;
    });
  }

  function removeCartItem(idx) {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  }

  async function tryApiRegister(payload) {
    try {
      const res = await fetch("/api/customers/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.customer) {
        handleCustomerRegistered(data.customer, false);
        return { ok: true, customer: data.customer };
      }
      if (res.status === 409 && data.customer) {
        handleCustomerRegistered(data.customer, true);
        return { ok: false, status: 409, customer: data.customer };
      }
      return { ok: false, status: res.status };
    } catch {
      return { ok: false, status: 0 };
    }
  }

  function handleCustomerRegistered(customer, isExisting) {
    setCustomers((prev) => {
      if (isExisting || prev.some((c) => c.email.toLowerCase() === customer.email.toLowerCase())) {
        return prev;
      }
      return [customer, ...prev];
    });
    setActiveCustomerId(customer._id);
    if (!isExisting) showToast("Customer registration saved (no login required).");
  }

  async function placeOrder() {
    if (cart.length === 0) return;
    if (!activeCustomer) {
      setCartOpen(false);
      setView("register");
      showToast("Please complete Registration Only to finalize your order.");
      return;
    }

    if (apiConnected) {
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customerId: activeCustomer._id, items: cart })
        });
        if (res.ok) {
          const data = await res.json();
          const refreshed = await fetch("/api/products").then((r) => r.json());
          if (Array.isArray(refreshed)) setProducts(refreshed);
          const orderObj = {
            _id: data._id,
            customerName: activeCustomer.fullName,
            customerEmail: activeCustomer.email,
            shipping: `${activeCustomer.shippingAddress}, ${activeCustomer.city}`,
            items: cart.map((i) => ({ ...i })),
            totalAmount: data.totalAmount,
            orderStatus: data.orderStatus || "Pending",
            orderDate: data.orderDate || new Date().toISOString()
          };
          setOrders((prev) => [orderObj, ...prev]);
          setCart([]);
          setCartOpen(false);
          setReceiptOrder(orderObj);
          return;
        }
      } catch {}
    }

    // Standalone atomic stock deduction
    setProducts((prev) =>
      prev.map((p) => {
        const matches = cart.filter((i) => i.productId === p._id);
        if (matches.length === 0) return p;
        return {
          ...p,
          variants: p.variants.map((v) => {
            const ordered = matches.find((m) => m.size === v.size && m.color === v.color);
            if (!ordered) return v;
            return { ...v, stockQuantity: Math.max(0, v.stockQuantity - ordered.quantity) };
          })
        };
      })
    );

    const totalAmount = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const orderObj = {
      _id: `WANO-${String(1001 + orders.length)}`,
      customerName: activeCustomer.fullName,
      customerEmail: activeCustomer.email,
      shipping: `${activeCustomer.shippingAddress}, ${activeCustomer.city}`,
      items: cart.map((i) => ({ ...i })),
      totalAmount,
      orderStatus: "Pending",
      orderDate: new Date().toISOString()
    };

    setOrders((prev) => [orderObj, ...prev]);
    setCart([]);
    setCartOpen(false);
    setReceiptOrder(orderObj);
    showToast(`Order ${orderObj._id} confirmed!`);
  }

  function handleAddProduct(newProdData) {
    const newProduct = {
      _id: `wano-${String(Date.now()).slice(-4)}`,
      ...newProdData
    };
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`Added "${newProduct.productName}" to Wano catalog.`);
  }

  function handleUpdateOrderStatus(orderId, nextStatus) {
    setOrders((prev) =>
      prev.map((o) => (o._id === orderId ? { ...o, orderStatus: nextStatus } : o))
    );
    showToast(`Order ${orderId} updated to ${nextStatus}.`);
  }

  function scrollToCatalog() {
    setView("shop");
    setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  return (
    <div className="wano-shell">
      {/* Sticky Navigation Bar — Intentionally excludes Login button */}
      <header className="wano-header">
        <div className="wano-header-inner">
          <button type="button" className="wano-brand-btn" onClick={() => setView("shop")}>
            <span className="wano-brand">WANO</span>
            <span className="wano-brand-sub">Apparel</span>
          </button>

          <nav className="wano-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={view === "shop" ? "active" : ""}
              onClick={() => setView("shop")}
            >
              Shop
            </button>
            <button
              type="button"
              className={view === "register" ? "active" : ""}
              onClick={() => setView("register")}
            >
              Register
            </button>
            <button
              type="button"
              className={view === "admin" ? "active" : ""}
              onClick={() => setView("admin")}
            >
              Admin
            </button>
          </nav>

          <div className="wano-header-actions">
            {activeCustomer && (
              <span className="registered-pill" title={`Registered as ${activeCustomer.email}`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>{activeCustomer.fullName}</span>
              </span>
            )}
            <button type="button" className="cart-trigger" onClick={() => setCartOpen(true)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="cart-label">Cart</span>
              <span className="cart-badge">{totalCartCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="wano-container">
        {view === "shop" && (
          <div className="shop-view">
            {/* Editorial Hero Banner */}
            <section className="wano-hero">
              <img src="/images/hero.jpg" alt="Wano Editorial Campaign" />
              <div className="wano-hero-overlay">
                <div className="wano-hero-content">
                  <p className="hero-eyebrow">Drop 01 · Minimalist Essentials</p>
                  <h1 className="editorial-heading">Crafted for Everyday Movement.</h1>
                  <p className="hero-copy">
                    Heavyweight fabrics, clean silhouettes, and frictionless shopping—inspect every
                    garment with Preview Item and register without login walls.
                  </p>
                  <div className="hero-actions">
                    <button type="button" className="btn btn-primary" onClick={scrollToCatalog}>
                      Explore Collection
                    </button>
                    <button
                      type="button"
                      className="btn btn-glass"
                      onClick={() => setView("register")}
                    >
                      Register for Drops
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Filter & Search Toolbar */}
            <section className="toolbar" ref={catalogRef}>
              <div className="cat-pills" role="group" aria-label="Filter by category">
                {["All", "Hoodies", "Tees", "Trousers"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`cat-pill ${selectedCategory === cat ? "active" : ""}`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="toolbar-controls">
                <div className="search-wrap">
                  <svg className="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search garments, fabric..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <select
                  aria-label="Filter by size"
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                >
                  <option value="All">All Sizes</option>
                  <option value="S">Size S</option>
                  <option value="M">Size M</option>
                  <option value="L">Size L</option>
                  <option value="XL">Size XL</option>
                </select>

                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </section>

            {/* Product Catalog Grid */}
            <section className="wano-grid" aria-label="Clothing catalog">
              {filteredProducts.length === 0 ? (
                <div className="catalog-empty">
                  No garments match your current filter. Try clearing the search or selecting
                  another size.
                </div>
              ) : (
                filteredProducts.map((p) => {
                  const totalStock = p.variants.reduce((sum, v) => sum + (v.stockQuantity || 0), 0);
                  const uniqueColors = [...new Set(p.variants.map((v) => v.color))].join(" · ");
                  return (
                    <article className="wano-card" key={p._id}>
                      <div className="wano-card-media">
                        <img src={p.mainImageUrl} alt={p.productName} />
                        <span className="badge-light card-cat-badge">{getCategoryName(p)}</span>
                        <span className={`badge-stock card-stock-badge ${totalStock > 0 ? "ok" : "out"}`}>
                          {totalStock > 0 ? `${totalStock} in stock` : "Sold Out"}
                        </span>
                      </div>
                      <div className="wano-card-body">
                        <div>
                          <h3 className="editorial-heading card-title">{p.productName}</h3>
                          <p className="card-colors">{uniqueColors}</p>
                          <p className="wano-price">{formatPrice(p.basePrice)}</p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-dark btn-full btn-with-icon btn-upper"
                          onClick={() => setPreviewProduct(p)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          <span>Preview Item</span>
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          </div>
        )}

        {view === "register" && (
          <RegistrationForm
            customers={customers}
            onRegistered={handleCustomerRegistered}
            onTryApiRegister={tryApiRegister}
            apiConnected={apiConnected}
          />
        )}

        {view === "admin" && (
          <AdminDashboard
            products={products}
            customers={customers}
            orders={orders}
            onAddProduct={handleAddProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}
      </main>

      <footer className="wano-footer">
        <div className="wano-footer-inner">
          <p>
            <span className="editorial-heading footer-brand">WANO</span> · Crafted for Everyday
            Movement.
          </p>
          <p>Personal Clothing E-Commerce Platform (Registration Only · No Login)</p>
        </div>
      </footer>

      {previewProduct && (
        <ItemPreviewModal
          product={previewProduct}
          onClose={() => setPreviewProduct(null)}
          onAddToCart={addToCart}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        cart={cart}
        customer={activeCustomer}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onPlaceOrder={placeOrder}
      />

      <OrderReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />

      {toast && <div className="wano-toast">{toast}</div>}
    </div>
  );
}
