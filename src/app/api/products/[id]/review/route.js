import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { authOptions } from "@/lib/authOptions";

export async function POST(req, { params }) {
  try {
    const { id } = await params;

    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    const { rating, review } = await req.json();

    await connectDB();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await Product.findByIdAndUpdate(id, {
      $push: {
        ratings: {
          user: session.user.id,
          rating,
          review,
        },
      },
    });

    return NextResponse.json({ message: "Review added" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
