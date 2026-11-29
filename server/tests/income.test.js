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

const sampleIncome = { amount: 2000000, category: "Salary", description: "Monthly salary" };

describe("income", () => {
  it("requires authentication", async () => {
    const res = await request(app).get("/api/income");
    expect(res.status).toBe(401);
  });

  it("creates and lists income records", async () => {
    const token = await GetToken();
    const create = await request(app)
      .post("/api/income")
      .set("Authorization", `Bearer ${token}`)
      .send(sampleIncome);
    expect(create.status).toBe(201);
    expect(create.body.amount).toBe(2000000);
    expect(create.body.category).toBe("Salary");

    const list = await request(app).get("/api/income").set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it("rejects invalid amount (non-integer and non-positive)", async () => {
    const token = await GetToken();
    const auth = { Authorization: `Bearer ${token}` };

    const floatRes = await request(app)
      .post("/api/income")
      .set(auth)
      .send({ ...sampleIncome, amount: 250.5 });
    expect(floatRes.status).toBe(400);

    const zeroRes = await request(app)
      .post("/api/income")
      .set(auth)
      .send({ ...sampleIncome, amount: 0 });
    expect(zeroRes.status).toBe(400);
  });

  it("rejects invalid category", async () => {
    const token = await GetToken();
    const res = await request(app)
      .post("/api/income")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...sampleIncome, category: "   " });
    expect(res.status).toBe(400);
  });

  it("retrieves an individual income record", async () => {
    const token = await GetToken();
    const auth = { Authorization: `Bearer ${token}` };
    const create = await request(app).post("/api/income").set(auth).send(sampleIncome);

    const res = await request(app).get(`/api/income/${create.body.id}`).set(auth);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(create.body.id);
    expect(res.body.amount).toBe(2000000);
  });

  it("prevents access to another user's income records", async () => {
    const tokenA = await GetToken("a@example.com");
    const tokenB = await GetToken("b@example.com");
    const create = await request(app)
      .post("/api/income")
      .set("Authorization", `Bearer ${tokenA}`)
      .send(sampleIncome);

    const getRes = await request(app)
      .get(`/api/income/${create.body.id}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(getRes.status).toBe(404);

    const patchRes = await request(app)
      .patch(`/api/income/${create.body.id}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ amount: 100 });
    expect(patchRes.status).toBe(404);

    const delRes = await request(app)
      .delete(`/api/income/${create.body.id}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(delRes.status).toBe(404);
  });

  it("updates and deletes an income record", async () => {
    const token = await GetToken();
    const auth = { Authorization: `Bearer ${token}` };
    const create = await request(app).post("/api/income").set(auth).send(sampleIncome);

    const update = await request(app)
      .patch(`/api/income/${create.body.id}`)
      .set(auth)
      .send({ amount: 2500000 });
    expect(update.status).toBe(200);
    expect(update.body.amount).toBe(2500000);
    expect(update.body.category).toBe("Salary");

    const del = await request(app).delete(`/api/income/${create.body.id}`).set(auth);
    expect(del.status).toBe(204);

    const afterDel = await request(app).get(`/api/income/${create.body.id}`).set(auth);
    expect(afterDel.status).toBe(404);
  });
});

describe("income filters", () => {
  it("filters by month and category and sorts newest first", async () => {
    const token = await GetToken();
    const auth = { Authorization: `Bearer ${token}` };
    const add = (category, date, amount = 10000) =>
      request(app).post("/api/income").set(auth).send({ amount, category, date });

    await add("Salary", "2026-10-31T23:59:59.999Z");
    await add("Salary", "2026-11-01T00:00:00.000Z");
    await add("Freelancing", "2026-11-15T12:00:00.000Z");

    const nov = await request(app).get("/api/income?month=2026-11").set(auth);
    expect(nov.status).toBe(200);
    expect(nov.body).toHaveLength(2);
    expect(nov.body[0].category).toBe("Freelancing");

    const novSalary = await request(app).get("/api/income?month=2026-11&category=Salary").set(auth);
    expect(novSalary.status).toBe(200);
    expect(novSalary.body).toHaveLength(1);
  });

  it("rejects an invalid month query parameter", async () => {
    const token = await GetToken();
    const res = await request(app)
      .get("/api/income?month=2026-13")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(400);
  });

  it("lists distinct sorted income categories", async () => {
    const token = await GetToken();
    const auth = { Authorization: `Bearer ${token}` };
    await request(app).post("/api/income").set(auth).send({ amount: 1000, category: "Salary" });
    await request(app).post("/api/income").set(auth).send({ amount: 1000, category: "Salary" });
    await request(app)
      .post("/api/income")
      .set(auth)
      .send({ amount: 1000, category: "Freelancing" });

    const res = await request(app).get("/api/income/categories").set(auth);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(["Freelancing", "Salary"]);
  });
});
