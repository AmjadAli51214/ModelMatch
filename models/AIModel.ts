import mongoose, { Schema } from "mongoose";

export interface IAIModel {
	name: string;
	provider: string;
	benchmarks?: {
		agenticCoding?: number;
		cybersecurity?: number;
		visualReasoning?: number;
		graduateReasoning?: number;
		multilingual?: number;
	};
	useCases: string[];
	securityRating: "safe" | "caution" | "avoid";
	costTier: "free" | "low" | "medium" | "high";
	dataRetention: boolean;
	createdAt?: Date;
	updatedAt?: Date;
}

const aiModelSchema = new Schema<IAIModel>(
	{
		name: {
			type: String,
			required: true,
			unique: true,
			trim: true,
		},
		provider: {
			type: String,
			required: true,
			trim: true,
		},
		benchmarks: {
			agenticCoding: { type: Number, min: 0, max: 100 },
			cybersecurity: { type: Number, min: 0, max: 100 },
			visualReasoning: { type: Number, min: 0, max: 100 },
			graduateReasoning: { type: Number, min: 0, max: 100 },
			multilingual: { type: Number, min: 0, max: 100 },
		},
		useCases: {
			type: [String],
			default: [],
		},
		securityRating: {
			type: String,
			enum: ["safe", "caution", "avoid"],
			required: true,
		},
		costTier: {
			type: String,
			enum: ["free", "low", "medium", "high"],
			required: true,
		},
		dataRetention: {
			type: Boolean,
			required: true,
		},
	},
	{ timestamps: true },
);

const AIModel =
	mongoose.models.AIModel || mongoose.model<IAIModel>("AIModel", aiModelSchema);

export default AIModel;

