import React, { useState } from "react";
import { COLOR_HEX_MAP, formatPrice, getCategoryName } from "../data/seedData";

export default function ItemPreviewModal({ product, onClose, onAddToCart }) {
  const colors = [...new Set(product.variants.map((v) => v.color))];
  const [color, setColor] = useState(colors[0] || "");

  const colorVariants = product.variants.filter((v) => v.color === color);
  const defaultSize =
    colorVariants.find((v) => v.size === "M" && v.stockQuantity > 0)?.size ||
    colorVariants.find((v) => v.stockQuantity > 0)?.size ||
    colorVariants[0]?.size ||
    "M";
  const [size, setSize] = useState(defaultSize);

  const activeVariant = colorVariants.find((v) => v.size === size) || colorVariants[0];
  const inStock = Boolean(activeVariant && activeVariant.stockQuantity > 0);

  function handleSelectColor(nextColor) {
    setColor(nextColor);
    const nextVariants = product.variants.filter((v) => v.color === nextColor);
    const matchSame = nextVariants.find((v) => v.size === size);
    if (matchSame) {
      setSize(matchSame.size);
    } else {
      setSize(
        nextVariants.find((v) => v.stockQuantity > 0)?.size || nextVariants[0]?.size || "M"
      );
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={`Preview ${product.productName}`}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-media">
          <img
            src={activeVariant?.previewImageUrl || product.mainImageUrl}
            alt={product.productName}
          />
          <span className="badge-dark modal-cat-badge">{getCategoryName(product)}</span>
        </div>

        <div className="modal-body">
          <div className="modal-top">
            <div className="modal-head">
              <div>
                <h2 className="editorial-heading modal-title">{product.productName}</h2>
                <p className="modal-price">{formatPrice(product.basePrice)}</p>
              </div>
              <button className="icon-btn" onClick={onClose} aria-label="Close Preview">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <p className="modal-desc">{product.description}</p>

            <div className="fabric-box">
              <p>
                <strong>Fabric &amp; Fit:</strong> {product.fabricDetails}
              </p>
              <p>
                <strong>Care:</strong> Cold machine wash, lay flat to dry.
              </p>
            </div>

            <div className="selector-group">
              <p className="selector-label">
                Color: <span className="selector-value">{color}</span>
              </p>
              <div className="swatch-row">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`swatch-btn ${c === color ? "active" : ""}`}
                    onClick={() => handleSelectColor(c)}
                  >
                    <span
                      className="swatch-dot"
                      style={{ backgroundColor: COLOR_HEX_MAP[c] || "#1C1C1E" }}
                    />
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="selector-group">
              <div className="selector-header">
                <p className="selector-label">Select Size</p>
                <span className={`stock-label ${inStock ? "in-stock" : "out-stock"}`}>
                  {inStock ? `In Stock (${activeVariant.stockQuantity} available)` : "Out of Stock"}
                </span>
              </div>
              <div className="pill-row">
                {colorVariants.map((v) => (
                  <button
                    key={v.size}
                    type="button"
                    className={`size-pill ${v.size === size ? "active" : ""} ${v.stockQuantity === 0 ? "depleted" : ""}`}
                    onClick={() => setSize(v.size)}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-full btn-with-icon"
            disabled={!inStock}
            onClick={() => onAddToCart(product, activeVariant)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
