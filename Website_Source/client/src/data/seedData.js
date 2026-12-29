export const COLOR_HEX_MAP = {
  "Charcoal Ink": "#1C1C1E",
  "Warm Alabaster": "#EFECE6",
  "Terracotta Clay": "#B85D3B",
  "Muted Sage": "#6E7F6B"
};

export const INITIAL_PRODUCTS = [
  {
    _id: "wano-01",
    categoryName: "Hoodies",
    productName: "Wano Heavyweight Oversized Hoodie",
    basePrice: 4200,
    fabricDetails: "460 GSM 100% Combed Cotton French Terry · Boxy Drop-Shoulder Fit",
    description:
      "Our signature heavyweight hoodie garment-dyed in washed charcoal for a structured silhouette and lived-in softness.",
    mainImageUrl: "/images/hoodie.jpg",
    variants: [
      { size: "S", color: "Charcoal Ink", stockQuantity: 6, previewImageUrl: "/images/hoodie.jpg" },
      { size: "M", color: "Charcoal Ink", stockQuantity: 10, previewImageUrl: "/images/hoodie.jpg" },
      { size: "L", color: "Charcoal Ink", stockQuantity: 4, previewImageUrl: "/images/hoodie.jpg" },
      { size: "XL", color: "Charcoal Ink", stockQuantity: 0, previewImageUrl: "/images/hoodie.jpg" },
      { size: "M", color: "Warm Alabaster", stockQuantity: 5, previewImageUrl: "/images/hoodie.jpg" },
      { size: "L", color: "Warm Alabaster", stockQuantity: 3, previewImageUrl: "/images/hoodie.jpg" }
    ]
  },
  {
    _id: "wano-02",
    categoryName: "Tees",
    productName: "Wano Terracotta Heavyweight Tee",
    basePrice: 1850,
    fabricDetails: "280 GSM Heavy Organic Cotton Jersey · Thick Ribbed Collar",
    description:
      "Cut with a relaxed drape and reinforced high-density neckline in Wano's signature Terracotta Clay tone.",
    mainImageUrl: "/images/tee.jpg",
    variants: [
      { size: "S", color: "Terracotta Clay", stockQuantity: 8, previewImageUrl: "/images/tee.jpg" },
      { size: "M", color: "Terracotta Clay", stockQuantity: 12, previewImageUrl: "/images/tee.jpg" },
      { size: "L", color: "Terracotta Clay", stockQuantity: 7, previewImageUrl: "/images/tee.jpg" },
      { size: "XL", color: "Terracotta Clay", stockQuantity: 4, previewImageUrl: "/images/tee.jpg" },
      { size: "M", color: "Charcoal Ink", stockQuantity: 0, previewImageUrl: "/images/tee.jpg" }
    ]
  },
  {
    _id: "wano-03",
    categoryName: "Trousers",
    productName: "Wano Pleated Relaxed Twill Trousers",
    basePrice: 3600,
    fabricDetails: "320 GSM Brushed Cotton Twill · Double Front Pleats",
    description:
      "Wide-leg tailored trousers engineered for effortless daily movement in muted sage olive green.",
    mainImageUrl: "/images/trousers.jpg",
    variants: [
      { size: "S", color: "Muted Sage", stockQuantity: 4, previewImageUrl: "/images/trousers.jpg" },
      { size: "M", color: "Muted Sage", stockQuantity: 9, previewImageUrl: "/images/trousers.jpg" },
      { size: "L", color: "Muted Sage", stockQuantity: 6, previewImageUrl: "/images/trousers.jpg" },
      { size: "XL", color: "Muted Sage", stockQuantity: 2, previewImageUrl: "/images/trousers.jpg" }
    ]
  }
];

export const INITIAL_CUSTOMERS = [
  {
    _id: "CUST-1001",
    fullName: "Suprim Deuja",
    email: "suprim.deuja@example.com",
    phone: "+977 9841000112",
    city: "Kathmandu",
    shippingAddress: "New Baneshwor, Ward 10",
    subscribeDrops: true,
    registeredAt: "2026-12-15T10:30:00.000Z"
  }
];

export const INITIAL_ORDERS = [];

export function getCategoryName(product) {
  if (!product) return "Essentials";
  if (typeof product.categoryName === "string" && product.categoryName) return product.categoryName;
  if (product.categoryId && typeof product.categoryId === "object") {
    return product.categoryId.categoryName || "Essentials";
  }
  return "Essentials";
}

export function formatPrice(amount) {
  return `NPR ${Number(amount || 0).toLocaleString()}`;
}
