import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(req) {
  try {
    await connectDB();
    const session = await getServerSession(authOptions);
    const body = await req.json();

    // Verify Stripe Payment if credit_card
    if (body.paymentMethod === "credit_card") {
      if (!body.paymentIntentId) {
        return NextResponse.json({ error: "Missing payment intent ID" }, { status: 400 });
      }
      const paymentIntent = await stripe.paymentIntents.retrieve(body.paymentIntentId);
      if (paymentIntent.status !== "succeeded") {
        return NextResponse.json({ error: "Payment not verified" }, { status: 400 });
      }
    }

    const order = await Order.create({
      user: session?.user?.id || null,
      guestEmail: !session ? body.guestEmail : null,
      items: body.items,
      subtotal: body.subtotal,
      shipping: body.shipping,
      total: body.total,
      paymentMethod: body.paymentMethod,
      paymentIntentId: body.paymentIntentId || null,
      shippingAddress: body.shippingAddress,
      paymentStatus: body.paymentMethod === "cash_on_delivery" ? "pending" : "paid",
    });

    await Promise.all(
      body.items.map((item) =>
        Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -item.quantity },
        })
      )
    );

    return NextResponse.json({ orderId: order._id }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const query = session.user.role === "admin" ? {} : { user: session.user.id };

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .populate("user", "name email");

    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
