import { Schema, model } from "mongoose";

const IncomeSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: "Amount must be an integer" },
    },
    category: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    date: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true },
);

IncomeSchema.index({ user: 1, date: -1 });

export const IncomeModel = model("Income", IncomeSchema);
