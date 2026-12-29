const express = require("express");
const { Category, Product, Customer, Order } = require("../models");
const router = express.Router();

// GET /api/products — List active garments with category info
router.get("/products", async (req, res) => {
  try {
    const products = await Product.find({ isActive: true }).populate("categoryId", "categoryName").sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:id — Preview Item endpoint (returns garment + embedded variants)
router.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("categoryId", "categoryName");
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: "Invalid product ID" });
  }
});

// POST /api/products — Admin: Create new garment
router.post("/products", async (req, res) => {
  try {
    const { categoryName, productName, description, fabricDetails, basePrice, mainImageUrl, variants } = req.body;
    let cat = await Category.findOne({ categoryName: categoryName || "Hoodies" });
    if (!cat) cat = await Category.create({ categoryName: categoryName || "Hoodies" });
    const created = await Product.create({
      categoryId: cat._id,
      productName,
      description,
      fabricDetails,
      basePrice,
      mainImageUrl: mainImageUrl || "/images/hoodie.jpg",
      variants: variants && variants.length ? variants : [
        { size: "S", color: "Charcoal Ink", stockQuantity: 5, previewImageUrl: "/images/hoodie.jpg" },
        { size: "M", color: "Charcoal Ink", stockQuantity: 8, previewImageUrl: "/images/hoodie.jpg" },
        { size: "L", color: "Charcoal Ink", stockQuantity: 6, previewImageUrl: "/images/hoodie.jpg" }
      ]
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/customers/register — Customer Registration Only (No Login / No Password)
router.post("/customers/register", async (req, res) => {
  try {
    const { fullName, email, phone, shippingAddress, city, subscribeDrops } = req.body;
    const customer = await Customer.create({
      fullName,
      email,
      phone,
      shippingAddress,
      city,
      subscribeDrops: subscribeDrops !== false
    });
    res.status(201).json({ message: "Registration successful", customer });
  } catch (err) {
    if (err.code === 11000) {
      const existing = await Customer.findOne({ email: (req.body.email || "").toLowerCase() });
      return res.status(409).json({ error: "Email is already registered.", customer: existing });
    }
    res.status(400).json({ error: err.message });
  }
});

// GET /api/customers — Admin: View registered customers
router.get("/customers", async (req, res) => {
  try {
    const customers = await Customer.find().sort({ registeredAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders — Place Order & Atomically Deduct Stock ($inc)
router.post("/orders", async (req, res) => {
  try {
    const { customerId, items } = req.body;
    if (!customerId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "customerId and non-empty items array are required." });
    }

    let totalAmount = 0;
    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          variants: { $elemMatch: { size: item.size, color: item.color, stockQuantity: { $gte: item.quantity } } }
        },
        { $inc: { "variants.$.stockQuantity": -item.quantity } },
        { new: true }
      );
      if (!updated) {
        return res.status(400).json({ error: `Insufficient stock for ${item.productName} (${item.size})` });
      }
      totalAmount += item.unitPrice * item.quantity;
    }

    const order = await Order.create({ customerId, items, totalAmount });
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/orders & PATCH /api/orders/:id — Admin Order Management
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find().populate("customerId", "fullName email city shippingAddress").sort({ orderDate: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/orders/:id", async (req, res) => {
  try {
    const updated = await Order.findByIdAndUpdate(req.params.id, { orderStatus: req.body.orderStatus }, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: "Order not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
