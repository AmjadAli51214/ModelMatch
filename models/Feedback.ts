import mongoose, { Document, Schema, models, model } from "mongoose";

export interface IFeedback extends Document {
  user: mongoose.Schema.Types.ObjectId;
  name: string;
  email: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Feedback = models.Feedback || model<IFeedback>("Feedback", FeedbackSchema);

export default Feedback;
