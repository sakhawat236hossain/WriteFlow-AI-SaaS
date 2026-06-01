import mongoose, { Schema, Document as MongooseDocument } from "mongoose";

export interface ITemplate extends MongooseDocument {
  title: string;
  description: string;
  image?: string;
  price: number;
  rating: number;
  category: "Blog" | "Social Media" | "Email" | "Ad Copy";
  prompt: string;
  sampleOutput?: string;
  usageCount: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const TemplateSchema = new Schema<ITemplate>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: "/templates/default.jpg" },
  price: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  category: { 
    type: String, 
    enum: ["Blog", "Social Media", "Email", "Ad Copy"], 
    required: true 
  },
  prompt: { type: String, required: true },
  sampleOutput: { type: String, default: "" },
  usageCount: { type: Number, default: 0 },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Template = mongoose.models.Template || mongoose.model<ITemplate>("Template", TemplateSchema);
