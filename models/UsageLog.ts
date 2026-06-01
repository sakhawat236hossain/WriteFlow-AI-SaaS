import mongoose, { Schema, Document as MongooseDocument } from "mongoose";

export interface IUsageLog extends MongooseDocument {
  userId: mongoose.Types.ObjectId;
  date: Date;
  agentUsed: "Content Draft" | "Rewrite" | "Chat" | "Summariser";
  promptSnippet: string;
  tokensUsed: number;
}

const UsageLogSchema = new Schema<IUsageLog>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  date: { type: Date, default: Date.now, index: true },
  agentUsed: { 
    type: String, 
    enum: ["Content Draft", "Rewrite", "Chat", "Summariser"], 
    required: true 
  },
  promptSnippet: { type: String, required: true },
  tokensUsed: { type: Number, default: 0 },
});

export const UsageLog = mongoose.models.UsageLog || mongoose.model<IUsageLog>("UsageLog", UsageLogSchema);
