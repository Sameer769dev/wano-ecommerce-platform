import React from "react";
import { formatPrice } from "../data/seedData";

export default function CartDrawer({
  isOpen,
  cart,
  customer,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder
}) {
  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div className="drawer-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Shopping Cart">
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3 className="editorial-heading drawer-title">Your Cart</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close Cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="cart-empty">
              Your Wano cart is empty. Preview an item to add it here.
            </div>
          ) : (
            cart.map((item, idx) => (
              <div className="cart-item" key={`${item.productId}-${item.color}-${item.size}`}>
                <img src={item.imageUrl} alt={item.productName} className="cart-thumb" />
                <div className="cart-item-info">
                  <p className="cart-item-name">{item.productName}</p>
                  <p className="cart-item-meta">
                    {item.color} · Size {item.size}
                  </p>
                  <div className="cart-item-bottom">
                    <div className="qty-control">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, -1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(idx, 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <span className="cart-item-price">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="cart-remove-btn"
                  onClick={() => onRemoveItem(idx)}
                  aria-label={`Remove ${item.productName}`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        <div className="drawer-footer">
          <div className="subtotal-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <div className="delivery-status-box">
            {customer ? (
              <span>
                <strong>Delivering to:</strong> {customer.fullName} ({customer.email}) ·{" "}
                {customer.shippingAddress}, {customer.city}
              </span>
            ) : (
              <span>
                <strong className="text-terracotta">Not registered yet.</strong> Click{" "}
                <strong>Place Order</strong> to complete quick registration (no login required).
              </span>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-full"
            disabled={cart.length === 0}
            onClick={onPlaceOrder}
          >
            Place Order (Cash on Delivery)
          </button>
        </div>
      </aside>
    </div>
  );
}
