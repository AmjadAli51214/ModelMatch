import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import connectDB from "@/lib/db";
import AIModel from "@/models/AIModel";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { AIModelSchema } from "@/lib/validations";

export async function GET() {
  const session = await getServerSession(authOptions);

  // Check if user is admin
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    // Get all models
    const models = await AIModel.find({}).lean();

    return NextResponse.json({ models }, { status: 200 });
  } catch (error) {
    console.error("Error fetching models:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  // Check if user is admin
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = AIModelSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid request body",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    await connectDB();

    const newModel = await AIModel.create(parsed.data);

    return NextResponse.json(
      {
        success: true,
        message: "Model added successfully!",
        model: newModel,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating model:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getServerSession(authOptions);

  // Check if user is admin
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    const { modelId, ...updateData } = body as { modelId: string };

    if (!modelId) {
      return NextResponse.json(
        { error: "Model ID is required" },
        { status: 400 },
      );
    }

    const parsed = AIModelSchema.partial().safeParse(updateData);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid request body",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    await connectDB();

    const updatedModel = await AIModel.findByIdAndUpdate(modelId, parsed.data, {
      new: true,
    }).lean();

    if (!updatedModel) {
      return NextResponse.json({ error: "Model not found" }, { status: 404 });
    }

    return NextResponse.json({ model: updatedModel }, { status: 200 });
  } catch (error) {
    console.error("Error updating model:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);

  // Check if user is admin
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { modelId } = await request.json();

    if (!modelId) {
      return NextResponse.json(
        { error: "Model ID is required" },
        { status: 400 },
      );
    }

    await connectDB();

    await AIModel.findByIdAndDelete(modelId);

    return NextResponse.json(
      { message: "Model deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting model:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 },
    );
  }
}
