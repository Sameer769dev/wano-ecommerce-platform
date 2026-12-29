const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  categoryName: { type: String, required: true, unique: true, trim: true },
  description: { type: String, default: "" }
});

const variantSchema = new mongoose.Schema({
  size: { type: String, enum: ["S", "M", "L", "XL"], required: true },
  color: { type: String, required: true, trim: true },
  stockQuantity: { type: Number, required: true, min: 0, default: 0 },
  previewImageUrl: { type: String, required: true }
});

const productSchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    productName: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    fabricDetails: { type: String, required: true },
    basePrice: { type: Number, required: true, min: 0 },
    mainImageUrl: { type: String, required: true },
    variants: [variantSchema],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

// Registration-Only Customer Schema (No password or login fields)
const customerSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  shippingAddress: { type: String, required: true },
  city: { type: String, required: true, trim: true },
  subscribeDrops: { type: Boolean, default: true },
  registeredAt: { type: Date, default: Date.now }
});

const orderSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
      productName: { type: String, required: true },
      size: { type: String, required: true },
      color: { type: String, required: true },
      quantity: { type: Number, required: true, min: 1 },
      unitPrice: { type: Number, required: true, min: 0 }
    }
  ],
  totalAmount: { type: Number, required: true, min: 0 },
  orderStatus: {
    type: String,
    enum: ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"],
    default: "Pending"
  },
  orderDate: { type: Date, default: Date.now }
});

module.exports = {
  Category: mongoose.model("Category", categorySchema),
  Product: mongoose.model("Product", productSchema),
  Customer: mongoose.model("Customer", customerSchema),
  Order: mongoose.model("Order", orderSchema)
};
