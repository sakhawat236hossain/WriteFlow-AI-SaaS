import mongoose, { Schema, Document as MongooseDocument } from "mongoose";

export interface IBooking extends MongooseDocument {
  userId: mongoose.Types.ObjectId;
  itemId: mongoose.Types.ObjectId;
  quantity: number;
  price: number;
  status: "Pending" | "Completed" | "Cancelled";
  createdAt: Date;
}

const BookingSchema = new Schema<IBooking>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  itemId: { type: Schema.Types.ObjectId, ref: "Template", required: true, index: true },
  quantity: { type: Number, default: 1 },
  price: { type: Number, required: true },
  status: { type: String, enum: ["Pending", "Completed", "Cancelled"], default: "Pending" },
  createdAt: { type: Date, default: Date.now },
});

export const Booking = mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);
