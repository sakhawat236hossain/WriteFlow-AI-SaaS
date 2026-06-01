import mongoose, { Schema, Document as MongooseDocument } from "mongoose";

export interface IReview extends MongooseDocument {
  rating: number;
  comment: string;
  userId: mongoose.Types.ObjectId;
  itemId: mongoose.Types.ObjectId;
  status: "Pending" | "Approved" | "Rejected";
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>({
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  itemId: { type: Schema.Types.ObjectId, ref: "Template", required: true, index: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  createdAt: { type: Date, default: Date.now },
});

export const Review = mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);
