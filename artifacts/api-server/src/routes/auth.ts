import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { SignupBody, LoginBody } from "@workspace/api-zod";

const router = Router();

router.post("/signup", async (req, res) => {
  const parsed = SignupBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please fill in all fields correctly." });
    return;
  }
  const { name, email, password, role, department } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
  if (existing.length > 0) {
    res.status(400).json({ error: "An account with that email already exists." });
    return;
  }

  const [user] = await db.insert(usersTable).values({
    name,
    email: email.toLowerCase(),
    password,
    role,
    department,
  }).returning();

  res.status(201).json({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
  });
});

router.post("/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Email and password are required." });
    return;
  }
  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
  if (!user || user.password !== password) {
    res.status(401).json({ error: "Incorrect email or password." });
    return;
  }

  res.json({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
  });
});

export default router;
