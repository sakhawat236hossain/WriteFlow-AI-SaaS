import mongoose, { Schema, Document as MongooseDocument } from "mongoose";

export interface IUser extends MongooseDocument {
  name: string;
  email: string;
  password?: string;
  role: "USER" | "ADMIN";
  plan: "Free" | "Pro" | "Team";
  bio?: string;
  avatar?: string;
  status: "Active" | "Banned";
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String }, // Optional because social login users won't have local password
  role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
  plan: { type: String, enum: ["Free", "Pro", "Team"], default: "Free" },
  bio: { type: String, default: "" },
  avatar: { type: String, default: "/avatars/default.png" },
  status: { type: String, enum: ["Active", "Banned"], default: "Active" },
  createdAt: { type: Date, default: Date.now },
});

export const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
