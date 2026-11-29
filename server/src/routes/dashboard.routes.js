import { Router } from "express";
import mongoose from "mongoose";
import { IncomeModel } from "../models/Income.js";
import { ExpenseModel } from "../models/Expense.js";
import { RequireAuth } from "../middleware/requireauth.js";
import { DashboardMonthlyQuerySchema } from "../schemas/dashboard.schema.js";

export const DashboardRouter = Router();
DashboardRouter.use(RequireAuth);

function computeSavingsRate(balance, totalIncome) {
  if (totalIncome <= 0) return 0;
  return Math.round((balance / totalIncome) * 100 * 100) / 100;
}

DashboardRouter.get("/summary", async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.UserId);
  const pipeline = [
    { $match: { user: userId } },
    { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
  ];

  const [incomeAgg, expenseAgg] = await Promise.all([
    IncomeModel.aggregate(pipeline),
    ExpenseModel.aggregate(pipeline),
  ]);

  const totalIncome = incomeAgg[0]?.total ?? 0;
  const incomeTransactionCount = incomeAgg[0]?.count ?? 0;
  const totalExpenses = expenseAgg[0]?.total ?? 0;
  const expenseTransactionCount = expenseAgg[0]?.count ?? 0;
  const balance = totalIncome - totalExpenses;

  res.json({
    totalIncome,
    totalExpenses,
    balance,
    savingsRate: computeSavingsRate(balance, totalIncome),
    incomeTransactionCount,
    expenseTransactionCount,
  });
});

DashboardRouter.get("/monthly", async (req, res) => {
  const parsed = DashboardMonthlyQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { year, month } = parsed.data;
  const userId = new mongoose.Types.ObjectId(req.UserId);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  const matchStage = { $match: { user: userId, date: { $gte: start, $lt: end } } };

  const [incomeAgg, expenseAgg] = await Promise.all([
    IncomeModel.aggregate([
      matchStage,
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]),
    ExpenseModel.aggregate([
      matchStage,
      {
        $facet: {
          summary: [{ $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }],
          byCategory: [
            { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
            { $sort: { total: -1, _id: 1 } },
            { $project: { _id: 0, category: "$_id", total: 1, count: 1 } },
          ],
        },
      },
    ]),
  ]);

  const monthlyIncome = incomeAgg[0]?.total ?? 0;
  const incomeTransactionCount = incomeAgg[0]?.count ?? 0;
  const expenseSummary = expenseAgg[0]?.summary?.[0];
  const monthlyExpenses = expenseSummary?.total ?? 0;
  const expenseTransactionCount = expenseSummary?.count ?? 0;
  const categoryBreakdown = expenseAgg[0]?.byCategory ?? [];

  res.json({
    year,
    month,
    monthlyIncome,
    monthlyExpenses,
    monthlyBalance: monthlyIncome - monthlyExpenses,
    incomeTransactionCount,
    expenseTransactionCount,
    categoryBreakdown,
  });
});
