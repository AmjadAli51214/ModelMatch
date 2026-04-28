import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectDB from "@/lib/db";
import Feedback from "@/models/Feedback";
import User from "@/models/User";
import { z } from "zod";

const feedbackSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, "Comment must be at least 10 characters long.").max(1000),
});

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email) {
    return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await request.json();
    const { rating, comment } = feedbackSchema.parse(body);

    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const newFeedback = new Feedback({
      user: user._id,
      name: user.name,
      email: user.email,
      rating,
      comment,
    });

    await newFeedback.save();

    return NextResponse.json({ success: true, message: "Thank you for your feedback!" }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid input.", errors: error.issues }, { status: 400 });
    }
    console.error("Feedback submission error:", error);
    return NextResponse.json({ message: "Something went wrong." }, { status: 500 });
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.email) {
    return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findOne({ email: session.user.email });

    if (!user || user.role !== 'admin') {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const feedbacks = await Feedback.find().sort({ createdAt: -1 }).populate('user', 'name email');

    return NextResponse.json(feedbacks, { status: 200 });
  } catch (error) {
    console.error("Error fetching feedback:", error);
    return NextResponse.json({ message: "Something went wrong." }, { status: 500 });
  }
}
