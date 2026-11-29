import request from "supertest";
import { describe, it, expect } from "vitest";
import { app } from "../src/app.js";

async function GetToken(email = "a@example.com") {
  await request(app)
    .post("/api/auth/register")
    .send({ name: "Tester", email, password: "password123" });
  const res = await request(app).post("/api/auth/login").send({ email, password: "password123" });
  return res.body.AccessToken;
}

describe("GET /api/dashboard/summary", () => {
  it("requires authentication", async () => {
    const res = await request(app).get("/api/dashboard/summary");
    expect(res.status).toBe(401);
  });

  it("handles no transactions safely", async () => {
    const token = await GetToken();
    const res = await request(app)
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      totalIncome: 0,
      totalExpenses: 0,
      balance: 0,
      savingsRate: 0,
      incomeTransactionCount: 0,
      expenseTransactionCount: 0,
    });
  });

  it("handles zero income without NaN or Infinity", async () => {
    const token = await GetToken();
    const auth = { Authorization: `Bearer ${token}` };
    await request(app).post("/api/expenses").set(auth).send({ amount: 50000, category: "Food" });

    const res = await request(app).get("/api/dashboard/summary").set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      totalIncome: 0,
      totalExpenses: 50000,
      balance: -50000,
      savingsRate: 0,
      incomeTransactionCount: 0,
      expenseTransactionCount: 1,
    });
  });

  it("calculates total income, expenses, balance, savingsRate and counts accurately", async () => {
    const token = await GetToken();
    const auth = { Authorization: `Bearer ${token}` };

    await request(app).post("/api/income").set(auth).send({ amount: 2000000, category: "Salary" });
    await request(app)
      .post("/api/income")
      .set(auth)
      .send({ amount: 500000, category: "Freelancing" });

    await request(app).post("/api/expenses").set(auth).send({ amount: 300000, category: "Food" });
    await request(app).post("/api/expenses").set(auth).send({ amount: 200000, category: "Travel" });
    await request(app)
      .post("/api/expenses")
      .set(auth)
      .send({ amount: 100000, category: "Shopping" });

    const res = await request(app).get("/api/dashboard/summary").set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      totalIncome: 2500000,
      totalExpenses: 600000,
      balance: 1900000,
      savingsRate: 76,
      incomeTransactionCount: 2,
      expenseTransactionCount: 3,
    });
  });

  it("excludes another user's financial records", async () => {
    const tokenA = await GetToken("a@example.com");
    const tokenB = await GetToken("b@example.com");

    await request(app)
      .post("/api/income")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ amount: 100000, category: "Salary" });
    await request(app)
      .post("/api/expenses")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ amount: 40000, category: "Food" });

    await request(app)
      .post("/api/income")
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ amount: 500000, category: "Business" });

    const resA = await request(app)
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(resA.body.totalIncome).toBe(100000);
    expect(resA.body.totalExpenses).toBe(40000);
  });
});

describe("GET /api/dashboard/monthly", () => {
  it("rejects missing or invalid year/month parameters", async () => {
    const token = await GetToken();
    const auth = { Authorization: `Bearer ${token}` };

    expect((await request(app).get("/api/dashboard/monthly").set(auth)).status).toBe(400);
    expect((await request(app).get("/api/dashboard/monthly?year=2026&month=13").set(auth)).status).toBe(400);
    expect((await request(app).get("/api/dashboard/monthly?year=abc&month=11").set(auth)).status).toBe(400);
  });

  it("handles strict UTC month boundaries and category-wise expense totals", async () => {
    const token = await GetToken();
    const auth = { Authorization: `Bearer ${token}` };

    // Adjacent months (should NOT be included in 2026-11)
    await request(app)
      .post("/api/income")
      .set(auth)
      .send({ amount: 99999, category: "Salary", date: "2026-10-31T23:59:59.999Z" });
    await request(app)
      .post("/api/expenses")
      .set(auth)
      .send({ amount: 88888, category: "Food", date: "2026-12-01T00:00:00.000Z" });

    // Target month 2026-11
    await request(app)
      .post("/api/income")
      .set(auth)
      .send({ amount: 2000000, category: "Salary", date: "2026-11-01T00:00:00.000Z" });
    await request(app)
      .post("/api/income")
      .set(auth)
      .send({ amount: 500000, category: "Freelancing", date: "2026-11-30T23:59:59.999Z" });

    await request(app)
      .post("/api/expenses")
      .set(auth)
      .send({ amount: 300000, category: "Food", date: "2026-11-05T10:00:00.000Z" });
    await request(app)
      .post("/api/expenses")
      .set(auth)
      .send({ amount: 150000, category: "Food", date: "2026-11-20T10:00:00.000Z" });
    await request(app)
      .post("/api/expenses")
      .set(auth)
      .send({ amount: 200000, category: "Travel", date: "2026-11-10T10:00:00.000Z" });

    const res = await request(app).get("/api/dashboard/monthly?year=2026&month=11").set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      year: 2026,
      month: 11,
      monthlyIncome: 2500000,
      monthlyExpenses: 650000,
      monthlyBalance: 1850000,
      incomeTransactionCount: 2,
      expenseTransactionCount: 3,
      categoryBreakdown: [
        { category: "Food", total: 450000, count: 2 },
        { category: "Travel", total: 200000, count: 1 },
      ],
    });
  });

  it("excludes other users in monthly summary", async () => {
    const tokenA = await GetToken("a@example.com");
    const tokenB = await GetToken("b@example.com");

    await request(app)
      .post("/api/expenses")
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ amount: 50000, category: "Food", date: "2026-11-10" });

    const resA = await request(app)
      .get("/api/dashboard/monthly?year=2026&month=11")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(resA.status).toBe(200);
    expect(resA.body.monthlyExpenses).toBe(0);
    expect(resA.body.categoryBreakdown).toEqual([]);
  });
});
