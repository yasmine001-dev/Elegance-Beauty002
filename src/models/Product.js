import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true },
    description: { type: String, required: true },
    price:       { type: Number, required: true },
    image:       { type: String, default: "/images/placeholder.jpg" },
    category: {
      type: String,
      enum: ["lips", "eyes", "face", "nails"],
      required: true,
    },
    subcategory: { type: String, required: true },
    brand:       { type: String, required: true, default: "Unknown" },
    stock:       { type: Number, default: 10 },
    ratings: [
      {
        user:   { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        rating: { type: Number, min: 1, max: 5 },
        review: { type: String },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
