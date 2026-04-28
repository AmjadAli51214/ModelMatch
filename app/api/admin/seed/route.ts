import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import connectDB from "@/lib/db";
import AIModel from "@/models/AIModel";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const sampleModels = [
  {
    name: "GPT-4o",
    provider: "OpenAI",
    benchmarks: {
      agenticCoding: 92,
      cybersecurity: 88,
      visualReasoning: 91,
      graduateReasoning: 89,
      multilingual: 85,
    },
    useCases: ["Full-stack development", "API design", "Code review"],
    securityRating: "safe" as const,
    costTier: "high" as const,
    dataRetention: false,
  },
  {
    name: "Claude 3.5 Sonnet",
    provider: "Anthropic",
    benchmarks: {
      agenticCoding: 88,
      cybersecurity: 90,
      visualReasoning: 87,
      graduateReasoning: 92,
      multilingual: 88,
    },
    useCases: ["Data analysis", "Research writing", "Security audit"],
    securityRating: "safe" as const,
    costTier: "medium" as const,
    dataRetention: false,
  },
  {
    name: "Gemini 1.5 Pro",
    provider: "Google",
    benchmarks: {
      agenticCoding: 85,
      cybersecurity: 82,
      visualReasoning: 94,
      graduateReasoning: 87,
      multilingual: 91,
    },
    useCases: ["Image analysis", "Multilingual content", "Long context"],
    securityRating: "safe" as const,
    costTier: "medium" as const,
    dataRetention: true,
  },
  {
    name: "Gemini 1.5 Flash",
    provider: "Google",
    benchmarks: {
      agenticCoding: 78,
      cybersecurity: 75,
      visualReasoning: 82,
      graduateReasoning: 76,
      multilingual: 80,
    },
    useCases: ["Quick responses", "High volume", "Cost sensitive"],
    securityRating: "safe" as const,
    costTier: "free" as const,
    dataRetention: true,
  },
  {
    name: "Claude 3 Opus",
    provider: "Anthropic",
    benchmarks: {
      agenticCoding: 90,
      cybersecurity: 92,
      visualReasoning: 89,
      graduateReasoning: 94,
      multilingual: 87,
    },
    useCases: ["Complex reasoning", "Security research", "Data science"],
    securityRating: "safe" as const,
    costTier: "high" as const,
    dataRetention: false,
  },
  {
    name: "GPT-4o mini",
    provider: "OpenAI",
    benchmarks: {
      agenticCoding: 82,
      cybersecurity: 80,
      visualReasoning: 79,
      graduateReasoning: 81,
      multilingual: 78,
    },
    useCases: ["Budget projects", "Prototyping", "Learning"],
    securityRating: "safe" as const,
    costTier: "low" as const,
    dataRetention: true,
  },
  {
    name: "Llama 3.1 (Open Source)",
    provider: "Meta",
    benchmarks: {
      agenticCoding: 80,
      cybersecurity: 78,
      visualReasoning: 72,
      graduateReasoning: 79,
      multilingual: 75,
    },
    useCases: ["Self-hosted", "Privacy-first", "Cost-free deployment"],
    securityRating: "safe" as const,
    costTier: "free" as const,
    dataRetention: false,
  },
  {
    name: "Mistral 8x7B",
    provider: "Mistral AI",
    benchmarks: {
      agenticCoding: 76,
      cybersecurity: 74,
      visualReasioning: 68,
      graduateReasoning: 75,
      multilingual: 72,
    },
    useCases: ["Open source", "Local deployment", "Fast inference"],
    securityRating: "safe" as const,
    costTier: "free" as const,
    dataRetention: false,
  },
  {
    name: "Grok-3",
    provider: "xAI",
    benchmarks: {
      agenticCoding: 84,
      cybersecurity: 86,
      visualReasoning: 85,
      graduateReasoning: 88,
      multilingual: 82,
    },
    useCases: ["Reasoning", "Real-time info", "Code generation"],
    securityRating: "caution" as const,
    costTier: "medium" as const,
    dataRetention: true,
  },
  {
    name: "Command R+ 35B",
    provider: "Cohere",
    benchmarks: {
      agenticCoding: 81,
      cybersecurity: 79,
      visualReasoning: 75,
      graduateReasoning: 82,
      multilingual: 86,
    },
    useCases: ["Enterprise apps", "Multilingual support", "RAG pipelines"],
    securityRating: "safe" as const,
    costTier: "low" as const,
    dataRetention: false,
  },
];

export async function POST() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    await AIModel.deleteMany({});

    const created = await AIModel.insertMany(sampleModels);

    return NextResponse.json(
      {
        success: true,
        message: `Seeded ${created.length} AI models into the database`,
        models: created,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Failed to seed database" },
      { status: 500 },
    );
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    const count = await AIModel.countDocuments();

    return NextResponse.json(
      {
        databaseStatus: count > 0 ? "populated" : "empty",
        modelCount: count,
        message: count === 0 ? "Database is empty. Run POST /api/admin/seed to populate." : `Database contains ${count} models.`,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Status check error:", error);
    return NextResponse.json(
      { error: "Failed to check database status" },
      { status: 500 },
    );
  }
}
