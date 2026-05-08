import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json([]);

    await connectDB();
    const user = await User.findById(session.user.id).populate("cart.productId");

    const cart = (user?.cart || [])
      .filter((item) => item.productId) // skip deleted products
      .map((item) => ({
        productId: item.productId._id,
        name: item.productId.name,
        price: item.productId.price,
        category: item.productId.category,
        subcategory: item.productId.subcategory,
        quantity: item.quantity,
      }));

    return NextResponse.json(cart);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { cart } = await req.json();
    await connectDB();

    const cartToSave = cart.map((i) => ({
      productId: i.productId || i._id,
      quantity: i.quantity,
    }));

    await User.findByIdAndUpdate(session.user.id, { cart: cartToSave });
    return NextResponse.json({ message: "Cart saved" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    await User.findByIdAndUpdate(session.user.id, { cart: [] });
    return NextResponse.json({ message: "Cart cleared" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
