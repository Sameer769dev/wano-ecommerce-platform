require("dotenv").config();
const mongoose = require("mongoose");
const { Category, Product } = require("./models");

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/wano_ecommerce";

async function seed() {
  await mongoose.connect(URI);
  await Category.deleteMany({});
  await Product.deleteMany({});

  const [hoodies, tees, trousers] = await Category.insertMany([
    { categoryName: "Hoodies", description: "Heavyweight structured hoodies" },
    { categoryName: "Tees", description: "Boxy organic cotton tees" },
    { categoryName: "Trousers", description: "Wide-leg relaxed trousers" }
  ]);

  await Product.insertMany([
    {
      categoryId: hoodies._id,
      productName: "Wano Heavyweight Oversized Hoodie",
      description: "Garment-dyed heavyweight hoodie in washed charcoal with dropped shoulders.",
      fabricDetails: "460 GSM 100% Combed Cotton French Terry",
      basePrice: 4200,
      mainImageUrl: "/images/hoodie.jpg",
      variants: [
        { size: "S", color: "Charcoal Ink", stockQuantity: 6, previewImageUrl: "/images/hoodie.jpg" },
        { size: "M", color: "Charcoal Ink", stockQuantity: 10, previewImageUrl: "/images/hoodie.jpg" },
        { size: "L", color: "Charcoal Ink", stockQuantity: 4, previewImageUrl: "/images/hoodie.jpg" },
        { size: "XL", color: "Charcoal Ink", stockQuantity: 0, previewImageUrl: "/images/hoodie.jpg" }
      ]
    },
    {
      categoryId: tees._id,
      productName: "Wano Terracotta Heavyweight Tee",
      description: "Relaxed drape boxy t-shirt in Wano's signature Terracotta Clay shade.",
      fabricDetails: "280 GSM Organic Cotton Jersey",
      basePrice: 1850,
      mainImageUrl: "/images/tee.jpg",
      variants: [
        { size: "S", color: "Terracotta Clay", stockQuantity: 8, previewImageUrl: "/images/tee.jpg" },
        { size: "M", color: "Terracotta Clay", stockQuantity: 12, previewImageUrl: "/images/tee.jpg" },
        { size: "L", color: "Terracotta Clay", stockQuantity: 7, previewImageUrl: "/images/tee.jpg" }
      ]
    },
    {
      categoryId: trousers._id,
      productName: "Wano Pleated Relaxed Twill Trousers",
      description: "Wide-leg tailored cotton twill trousers built for everyday movement.",
      fabricDetails: "320 GSM Brushed Cotton Twill",
      basePrice: 3600,
      mainImageUrl: "/images/trousers.jpg",
      variants: [
        { size: "S", color: "Muted Sage", stockQuantity: 4, previewImageUrl: "/images/trousers.jpg" },
        { size: "M", color: "Muted Sage", stockQuantity: 9, previewImageUrl: "/images/trousers.jpg" },
        { size: "L", color: "Muted Sage", stockQuantity: 6, previewImageUrl: "/images/trousers.jpg" }
      ]
    }
  ]);

  console.log("Wano MongoDB seed complete.");
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
