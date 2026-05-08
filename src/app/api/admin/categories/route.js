import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Category from "@/models/Category";
import { requireAdmin } from "@/lib/adminAuth";

/** List all active categories (public) */
export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/** Create new category (admin only) */
export async function POST(req) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    await connectDB();
    const { name } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }

    const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
    const category = await Category.create({ name: name.trim(), slug });
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    // Duplicate key
    if (error.code === 11000) {
      return NextResponse.json({ error: "Category already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
