import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import connectDB from "@/lib/db";
import AIModel from "@/models/AIModel";
import { RecommendSchema } from "@/lib/validations";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

type BenchmarkKey =
	| "agenticCoding"
	| "cybersecurity"
	| "graduateReasoning"
	| "multilingual"
	| "visualReasoning";

type AIModelRecord = {
	_id: string;
	name: string;
	provider: string;
	benchmarks?: Partial<Record<BenchmarkKey, number>>;
	useCases: string[];
	securityRating: "safe" | "caution" | "avoid";
	costTier: "free" | "low" | "medium" | "high";
	dataRetention: boolean;
	createdAt: Date;
	updatedAt: Date;
};

type BudgetTier = "free" | "low" | "medium" | "high";

type StackOption = {
	id: string;
	name: string;
	description: string;
	bestFor: Array<"app" | "security" | "data" | "multilingual" | "visual" | "agent">;
	budgetTier: BudgetTier;
	tools: {
		frontend: string;
		backend: string;
		database: string;
		hosting: string;
		auth: string;
		ai: string;
	};
	scores: {
		security: number;
		reliability: number;
		accuracy: number;
		speed: number;
		efficiency: number;
	};
	studentPerks: string[];
};

const budgetRank: Record<BudgetTier, number> = {
	free: 1,
	low: 2,
	medium: 3,
	high: 4,
};

const stackCatalog: StackOption[] = [
	{
		id: "next-mongo-vercel",
		name: "Modern TypeScript Web Stack",
		description:
			"Next.js with MongoDB Atlas gives fast iteration, predictable scaling, and secure app-router APIs.",
		bestFor: ["app", "agent", "data"],
		budgetTier: "low",
		tools: {
			frontend: "Next.js",
			backend: "Next.js Route Handlers",
			database: "MongoDB Atlas",
			hosting: "Vercel",
			auth: "NextAuth.js",
			ai: "Gemini API",
		},
		scores: {
			security: 84,
			reliability: 90,
			accuracy: 86,
			speed: 93,
			efficiency: 91,
		},
		studentPerks: [
			"Vercel hobby tier for personal projects",
			"MongoDB Atlas free cluster for learning",
			"Gemini free quota for prototyping",
		],
	},
	{
		id: "nuxt-supabase-cloudflare",
		name: "Cost-Optimized Full Stack",
		description:
			"Nuxt + Supabase + Cloudflare prioritizes low cost and strong global delivery for MVPs.",
		bestFor: ["app", "multilingual", "agent"],
		budgetTier: "free",
		tools: {
			frontend: "Nuxt 4",
			backend: "Supabase Edge Functions",
			database: "PostgreSQL (Supabase)",
			hosting: "Cloudflare Pages",
			auth: "Supabase Auth",
			ai: "OpenRouter",
		},
		scores: {
			security: 82,
			reliability: 86,
			accuracy: 84,
			speed: 88,
			efficiency: 94,
		},
		studentPerks: [
			"Supabase free tier for early-stage apps",
			"Cloudflare free global CDN and edge deploy",
			"OpenRouter credit-friendly model routing",
		],
	},
	{
		id: "spring-azure-openai",
		name: "Enterprise Security Stack",
		description:
			"Spring Boot with Azure and managed AI services is strong for regulated workloads and policy control.",
		bestFor: ["security", "data", "agent"],
		budgetTier: "high",
		tools: {
			frontend: "React + TypeScript",
			backend: "Spring Boot",
			database: "Azure Cosmos DB",
			hosting: "Azure App Service",
			auth: "Microsoft Entra ID",
			ai: "Azure OpenAI",
		},
		scores: {
			security: 95,
			reliability: 93,
			accuracy: 92,
			speed: 84,
			efficiency: 78,
		},
		studentPerks: [
			"Azure for Students credits (region dependent)",
			"GitHub Student Developer Pack integrations",
		],
	},
	{
		id: "django-railway-pgvector",
		name: "AI Product Starter Stack",
		description:
			"Django + PostgreSQL + Railway is practical for shipping AI prototypes quickly with robust defaults.",
		bestFor: ["data", "app", "visual"],
		budgetTier: "medium",
		tools: {
			frontend: "Next.js",
			backend: "Django REST Framework",
			database: "PostgreSQL + pgvector",
			hosting: "Railway",
			auth: "Auth.js",
			ai: "Gemini API",
		},
		scores: {
			security: 87,
			reliability: 88,
			accuracy: 90,
			speed: 82,
			efficiency: 85,
		},
		studentPerks: [
			"Railway trial credits for small deployments",
			"PostgreSQL free tiers available from several providers",
		],
	},
	{
		id: "sveltekit-fly-neon",
		name: "Performance-First Lean Stack",
		description:
			"SvelteKit with Neon serverless Postgres keeps runtime lean and response times low.",
		bestFor: ["app", "multilingual", "visual"],
		budgetTier: "low",
		tools: {
			frontend: "SvelteKit",
			backend: "SvelteKit Endpoints",
			database: "Neon PostgreSQL",
			hosting: "Fly.io",
			auth: "Lucia Auth",
			ai: "Gemini API",
		},
		scores: {
			security: 80,
			reliability: 84,
			accuracy: 83,
			speed: 94,
			efficiency: 89,
		},
		studentPerks: [
			"Neon free serverless Postgres plan",
			"Fly.io free allowance for low traffic apps",
		],
	},
];

function buildStackRecommendations(params: {
	projectType: "app" | "security" | "data" | "multilingual" | "visual" | "agent";
	budget: BudgetTier;
	sensitiveData: boolean;
	performance: "speed" | "accuracy" | "balanced";
	isStudent: boolean;
}) {
	const { projectType, budget, sensitiveData, performance, isStudent } = params;

	const filtered = stackCatalog.filter(
		(stack) => budgetRank[stack.budgetTier] <= budgetRank[budget],
	);

	const weighted = filtered
		.map((stack) => {
			const focusSecurity = sensitiveData ? 0.35 : 0.2;
			const focusReliability = 0.2;
			const focusAccuracy = performance === "accuracy" ? 0.3 : 0.2;
			const focusSpeed = performance === "speed" ? 0.3 : 0.2;
			const focusEfficiency = budget === "free" || budget === "low" ? 0.25 : 0.15;

			const rawScore =
				stack.scores.security * focusSecurity +
				stack.scores.reliability * focusReliability +
				stack.scores.accuracy * focusAccuracy +
				stack.scores.speed * focusSpeed +
				stack.scores.efficiency * focusEfficiency;

			const projectBonus = stack.bestFor.includes(projectType) ? 8 : 0;
			const studentBonus = isStudent ? Math.min(6, stack.studentPerks.length * 2) : 0;

			const finalScore = Math.round(rawScore + projectBonus + studentBonus);

			return {
				...stack,
				fitScore: finalScore,
				reason:
					projectBonus > 0
						? "Strong alignment with your project type and operational priorities."
						: "Balanced tooling with strong production characteristics.",
			};
		})
		.sort((a, b) => b.fitScore - a.fitScore)
		.slice(0, 3);

	return weighted;
}

const benchmarkByProjectType: Record<
	"app" | "security" | "data" | "multilingual" | "visual" | "agent",
	BenchmarkKey
> = {
	app: "agenticCoding",
	security: "cybersecurity",
	data: "graduateReasoning",
	multilingual: "multilingual",
	visual: "visualReasoning",
	agent: "agenticCoding",
};

export async function POST(request: NextRequest) {
	const session = await getServerSession(authOptions);
	if (!session) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
	}

	try {
		const body: unknown = await request.json();
		const parsed = RecommendSchema.safeParse(body);

		if (!parsed.success) {
			return NextResponse.json(
				{
					error: "Invalid request body",
					details: parsed.error.flatten(),
				},
				{ status: 400 },
			);
		}

		const { projectType, budget, sensitiveData, performance, isStudent } =
			parsed.data;

		await connectDB();

		const query: {
			costTier: "free" | "low" | "medium" | "high";
			dataRetention?: boolean;
		} = {
			costTier: budget,
		};

		if (sensitiveData) {
			query.dataRetention = false;
		}

		const models = (await AIModel.find(query).lean()) as AIModelRecord[];
		const benchmarkKey = benchmarkByProjectType[projectType];

		const topModels = models
			.map((model) => ({
				...model,
				score:
					(model.benchmarks?.[benchmarkKey] ?? 0) +
					(performance === "accuracy"
						? (model.benchmarks?.graduateReasoning ?? 0) * 0.12
						: performance === "speed"
							? (model.benchmarks?.agenticCoding ?? 0) * 0.1
							: ((model.benchmarks?.agenticCoding ?? 0) +
									(model.benchmarks?.graduateReasoning ?? 0)) *
								0.06),
			}))
			.sort((a, b) => b.score - a.score)
			.slice(0, 3);

		const suggestedStacks = buildStackRecommendations({
			projectType,
			budget,
			sensitiveData,
			performance,
			isStudent,
		});

		const lifecycleGuide = [
			{
				phase: "1. Plan",
				action:
					"Define project type, budget, and privacy needs before selecting AI models.",
			},
			{
				phase: "2. Build",
				action:
					"Start with one recommended stack and implement auth, logging, and evaluation early.",
			},
			{
				phase: "3. Validate",
				action:
					"Benchmark model quality and latency using your real prompts and edge cases.",
			},
			{
				phase: "4. Deploy",
				action:
					"Use managed hosting with environment-based secrets and staged rollout.",
			},
			{
				phase: "5. Improve",
				action:
					"Track feedback, model drift, and cost per request to refine recommendations.",
			},
		];

		return NextResponse.json(
			{ models: topModels, suggestedStacks, lifecycleGuide },
			{ status: 200 },
		);
	} catch {
		return NextResponse.json(
			{ error: "Something went wrong" },
			{ status: 500 },
		);
	}
}
