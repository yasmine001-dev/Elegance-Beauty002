import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { sendConfirmationEmail } from "@/lib/mailer";

export async function POST(req) {
  try {
    const { name, email, phone, password } = await req.json();

    if (!name || !email || !phone || !password) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }

    // Validate Egyptian mobile number: 010/011/012/015 + 8 digits
    const EG_PHONE_RE = /^(010|011|012|015)\d{8}$/;
    const normalizedPhone = phone.replace(/\s|-/g, "");
    if (!EG_PHONE_RE.test(normalizedPhone)) {
      return NextResponse.json(
        { error: "Invalid phone number. Must be an Egyptian number (010/011/012/015 + 8 digits)" },
        { status: 400 }
      );
    }


    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: "Email already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, phone, password: hashedPassword });

    try {
      await sendConfirmationEmail(user.email, user.name);
    } catch (emailError) {
      console.error("Failed to send confirmation email:", emailError);
      // We still return 201 Created because the user was successfully registered
    }

    return NextResponse.json({ message: "User created", userId: user._id }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
