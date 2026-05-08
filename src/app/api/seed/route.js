import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import products from "@/lib/seedData";


export async function GET() {
  try {
    await connectDB();
    await Product.deleteMany({});
    await Product.insertMany(products);
    return NextResponse.json({ message: `${products.length} products seeded` });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
// localhost:3000/api/seed
