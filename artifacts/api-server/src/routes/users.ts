import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateUserBody, GetUserParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  res.json(users.map(u => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
    avatarUrl: u.avatarUrl ?? null,
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const { name, role, department, avatarUrl } = parsed.data;
  const existing = await db.select().from(usersTable).where(eq(usersTable.name, name));
  if (existing.length > 0) {
    const u = existing[0];
    res.status(201).json({ ...u, createdAt: u.createdAt.toISOString(), avatarUrl: u.avatarUrl ?? null });
    return;
  }
  const [user] = await db.insert(usersTable).values({ name, role, department, avatarUrl: avatarUrl ?? null }).returning();
  res.status(201).json({ ...user, createdAt: user.createdAt.toISOString(), avatarUrl: user.avatarUrl ?? null });
});

router.get("/:id", async (req, res) => {
  const parsed = GetUserParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, parsed.data.id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({ ...user, createdAt: user.createdAt.toISOString(), avatarUrl: user.avatarUrl ?? null });
});

export default router;
