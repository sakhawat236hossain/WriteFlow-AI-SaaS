import mongoose, { Schema, Document as MongooseDocument } from "mongoose";

export interface IDocument extends MongooseDocument {
  title: string;
  content: string;
  category: "Blog" | "Social Media" | "Email" | "Ad Copy";
  status: "Draft" | "Published" | "Archived";
  authorId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DocumentSchema = new Schema<IDocument>({
  title: { type: String, required: true },
  content: { type: String, default: "" },
  category: { 
    type: String, 
    enum: ["Blog", "Social Media", "Email", "Ad Copy"], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ["Draft", "Published", "Archived"], 
    default: "Draft" 
  },
  authorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true // Automatically handles createdAt and updatedAt
});

export const Document = mongoose.models.Document || mongoose.model<IDocument>("Document", DocumentSchema);
