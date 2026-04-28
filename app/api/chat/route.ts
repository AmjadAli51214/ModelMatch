import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(500),
  context: z.string().optional(),
});

const SYSTEM_INSTRUCTION =
  "You are a helpful assistant for ModelMatch, a tool that helps developers choose AI models and free developer tools. Answer questions about free developer tools, their limits, pricing, and which to choose. Be concise, helpful, and technical. Always mention specific limits like 512MB, 30K chars/month etc. Respond in English only.";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = ChatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY");
    }

    const { message, context } = parsed.data;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = context
      ? `${SYSTEM_INSTRUCTION}\n\nContext: ${context}\n\nUser question: ${message}`
      : `${SYSTEM_INSTRUCTION}\n\nUser question: ${message}`;

    const result = await model.generateContent(prompt);
    const reply = result.response.text().trim();

    return NextResponse.json({ reply }, { status: 200 });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("[/api/chat] Gemini request failed:", errorMsg);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
