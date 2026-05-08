import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { requireAdmin } from "@/lib/adminAuth";

export async function PUT(req, { params }) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    // Sanitize numeric fields
    if (body.price !== undefined) body.price = Number(body.price);
    if (body.stock !== undefined) body.stock = Number(body.stock);

    // Remove undefined/empty image to avoid overwriting with empty string
    if (!body.image) delete body.image;

    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await params;
    await Product.findByIdAndUpdate(id, { isActive: false });
    return NextResponse.json({ message: "Product deleted" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
