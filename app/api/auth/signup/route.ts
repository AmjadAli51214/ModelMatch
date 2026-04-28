import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { z } from "zod";

const signupSchema = z.object({
  email: z.string().email().transform((val) => val.toLowerCase()),
  password: z.string().min(8).regex(/^(?=.*[A-Z])(?=.*\d)(?=.*[@#!])/, "Password must contain at least one uppercase letter, one number, and one special character (@, #, !)."),
  name: z.string().min(2),
  designation: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const { email, password, name, designation } = signupSchema.parse(body);

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: "Email already exists. Use a different email." }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      designation,
      role: "user",
    });

    await newUser.save();

    return NextResponse.json({ success: true, message: "Account created successfully" }, { status: 201 });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ message: "Email already exists. Use a different email." }, { status: 500 });
  }

}