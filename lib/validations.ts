import { z } from "zod";

const scoreSchema = z.number().min(0).max(100);

const benchmarksSchema = z
	.object({
		agenticCoding: scoreSchema.optional(),
		cybersecurity: scoreSchema.optional(),
		visualReasoning: scoreSchema.optional(),
		graduateReasoning: scoreSchema.optional(),
		multilingual: scoreSchema.optional(),
	})
	.optional();

export const RecommendSchema = z.object({
	projectType: z.enum([
		"app",
		"security",
		"data",
		"multilingual",
		"visual",
		"agent",
	]),
	budget: z.enum(["free", "low", "medium", "high"]),
	sensitiveData: z.boolean(),
	performance: z.enum(["speed", "accuracy", "balanced"]),
	isStudent: z.boolean(),
});

export const AIModelSchema = z.object({
	name: z.string().min(2),
	provider: z.string().min(1),
	benchmarks: benchmarksSchema,
	useCases: z.array(z.string()),
	securityRating: z.enum(["safe", "caution", "avoid"]),
	costTier: z.enum(["free", "low", "medium", "high"]),
	dataRetention: z.boolean(),
});

export const BenchmarkParseSchema = z.object({
	modelName: z.string(),
	scores: z.object({
		agenticCoding: scoreSchema.optional(),
		cybersecurity: scoreSchema.optional(),
		visualReasoning: scoreSchema.optional(),
		graduateReasoning: scoreSchema.optional(),
		multilingual: scoreSchema.optional(),
	}),
});

export type RecommendInput = z.infer<typeof RecommendSchema>;
export type AIModelInput = z.infer<typeof AIModelSchema>;
export type BenchmarkParseInput = z.infer<typeof BenchmarkParseSchema>;
