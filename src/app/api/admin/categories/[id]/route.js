import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import { requireAdmin } from "@/lib/adminAuth";

/** Update category name */
export async function PUT(req, { params }) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await params;
    const { name } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
    const updated = await Category.findByIdAndUpdate(
      id,
      { name: name.trim(), slug },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ error: "Category name already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/** Soft-delete: mark isActive = false */
export async function DELETE(req, { params }) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await params;
    await Category.findByIdAndUpdate(id, { isActive: false });
    return NextResponse.json({ message: "Category deleted" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
