import mongoose, { Schema, Document } from "mongoose";

export interface IReview extends Document {
  name: string;
  category?: string;
  date: Date;
  message: string;
}

const reviewSchema = new Schema<IReview>({
  name: { type: String, required: true },
  category: { type: String },
  date: { type: Date, default: Date.now },
  message: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model<IReview>("Review", reviewSchema);
