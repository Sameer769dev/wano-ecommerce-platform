import React from "react";
import { formatPrice } from "../data/seedData";

export default function OrderReceiptModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Order Confirmation">
      <div className="receipt-card" onClick={(e) => e.stopPropagation()}>
        <div className="receipt-head">
          <div className="receipt-check">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <div>
            <p className="receipt-eyebrow">Order Confirmed</p>
            <h3 className="editorial-heading receipt-title">Thank you for shopping Wano</h3>
          </div>
        </div>

        <div className="receipt-body">
          <div className="receipt-row receipt-divider">
            <span className="muted">Reference ID</span>
            <strong>{order._id}</strong>
          </div>
          <div className="receipt-row">
            <span className="muted">Customer</span>
            <span className="strong-soft">{order.customerName}</span>
          </div>
          <div className="receipt-row">
            <span className="muted">Shipping</span>
            <span className="strong-soft text-right">{order.shipping}</span>
          </div>

          <ul className="receipt-items">
            {order.items.map((item, idx) => (
              <li key={idx}>
                <span>
                  {item.productName} ({item.size}, {item.color}) × {item.quantity}
                </span>
                <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
              </li>
            ))}
          </ul>

          <div className="receipt-row receipt-total">
            <span>Total Paid (COD)</span>
            <span className="text-terracotta">{formatPrice(order.totalAmount)}</span>
          </div>
        </div>

        <button type="button" className="btn btn-dark btn-full" onClick={onClose}>
          Continue Browsing
        </button>
      </div>
    </div>
  );
}
