import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    guestEmail: { type: String, default: null },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: String,
        price: Number,
        quantity: Number,
        category: String,
      },
    ],
    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 5.99 },
    total: { type: Number, required: true },
    // FIX: only credit_card (Stripe) and cash_on_delivery as per requirements
    paymentMethod: {
      type: String,
      enum: ["credit_card", "cash_on_delivery"],
      required: true,
    },
    paymentIntentId: { type: String, default: null },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: ["processing", "shipped", "delivered", "cancelled"],
      default: "processing",
    },
    shippingAddress: {
      fullName: String,
      address: String,
      city: String,
      phone: String,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
