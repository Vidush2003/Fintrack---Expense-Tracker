import { Router } from "express";
import mongoose from "mongoose";
import { IncomeModel } from "../models/Income.js";
import { RequireAuth } from "../middleware/requireauth.js";
import { validate } from "../middleware/validate.js";
import {
  CreateIncomeSchema,
  UpdateIncomeSchema,
  ListIncomeQuerySchema,
} from "../schemas/income.schema.js";

export const IncomeRouter = Router();
IncomeRouter.use(RequireAuth);

function toDTO(doc) {
  return {
    id: doc.id,
    amount: doc.amount,
    category: doc.category,
    description: doc.description,
    date: doc.date,
  };
}

IncomeRouter.post("/", validate(CreateIncomeSchema), async (req, res) => {
  const income = await IncomeModel.create({ ...req.body, user: req.UserId });
  res.status(201).json(toDTO(income));
});

IncomeRouter.get("/", async (req, res) => {
  const parsed = ListIncomeQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { month, category } = parsed.data;
  const filter = { user: req.UserId };
  if (month) {
    const [year, mon] = month.split("-").map(Number);
    filter.date = {
      $gte: new Date(Date.UTC(year, mon - 1, 1)),
      $lt: new Date(Date.UTC(year, mon, 1)),
    };
  }
  if (category) filter.category = category;

  const incomes = await IncomeModel.find(filter).sort({ date: -1 }).limit(100);
  res.json(incomes.map(toDTO));
});

IncomeRouter.get("/categories", async (req, res) => {
  const categories = await IncomeModel.distinct("category", { user: req.UserId });
  res.json(categories.sort());
});

IncomeRouter.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: "Income not found" });
    return;
  }
  const income = await IncomeModel.findOne({ _id: req.params.id, user: req.UserId });
  if (!income) {
    res.status(404).json({ message: "Income not found" });
    return;
  }
  res.json(toDTO(income));
});

IncomeRouter.patch("/:id", validate(UpdateIncomeSchema), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: "Income not found" });
    return;
  }
  const income = await IncomeModel.findOneAndUpdate(
    { _id: req.params.id, user: req.UserId },
    req.body,
    { new: true, runValidators: true },
  );
  if (!income) {
    res.status(404).json({ message: "Income not found" });
    return;
  }
  res.json(toDTO(income));
});

IncomeRouter.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: "Income not found" });
    return;
  }
  const income = await IncomeModel.findOneAndDelete({
    _id: req.params.id,
    user: req.UserId,
  });
  if (!income) {
    res.status(404).json({ message: "Income not found" });
    return;
  }
  res.status(204).send();
});
