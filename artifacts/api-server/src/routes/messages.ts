import { Router } from "express";
import { db } from "@workspace/db";
import { messagesTable, usersTable } from "@workspace/db";
import { eq, or, and, desc, sql } from "drizzle-orm";
import { ListMessagesQueryParams, SendMessageBody, ListConversationsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/conversations", async (req, res) => {
  const parsed = ListConversationsQueryParams.safeParse({ userId: Number(req.query.userId) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  const { userId } = parsed.data;

  const msgs = await db.select().from(messagesTable)
    .where(or(eq(messagesTable.fromId, userId), eq(messagesTable.toId, userId)))
    .orderBy(desc(messagesTable.createdAt));

  const users = await db.select().from(usersTable);
  const userMap = new Map(users.map(u => [u.id, u]));

  const conversationMap = new Map<number, {
    userId: number; userName: string; userRole: string;
    lastMessage: string; lastMessageAt: string; unreadCount: number;
  }>();

  for (const msg of msgs) {
    const otherId = msg.fromId === userId ? msg.toId : msg.fromId;
    if (!conversationMap.has(otherId)) {
      const other = userMap.get(otherId);
      if (!other) continue;
      conversationMap.set(otherId, {
        userId: otherId,
        userName: other.name,
        userRole: other.role,
        lastMessage: msg.content,
        lastMessageAt: msg.createdAt.toISOString(),
        unreadCount: 0,
      });
    }
    if (!msg.read && msg.toId === userId) {
      conversationMap.get(otherId)!.unreadCount++;
    }
  }

  res.json(Array.from(conversationMap.values()));
});

router.get("/", async (req, res) => {
  const parsed = ListMessagesQueryParams.safeParse({
    userId: Number(req.query.userId),
    withUserId: req.query.withUserId ? Number(req.query.withUserId) : undefined,
  });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  const { userId, withUserId } = parsed.data;

  let whereClause;
  if (withUserId) {
    whereClause = or(
      and(eq(messagesTable.fromId, userId), eq(messagesTable.toId, withUserId)),
      and(eq(messagesTable.fromId, withUserId), eq(messagesTable.toId, userId)),
    );
  } else {
    whereClause = or(eq(messagesTable.fromId, userId), eq(messagesTable.toId, userId));
  }

  const msgs = await db.select().from(messagesTable)
    .where(whereClause)
    .orderBy(messagesTable.createdAt);

  const users = await db.select().from(usersTable);
  const userMap = new Map(users.map(u => [u.id, u]));

  res.json(msgs.map(m => ({
    id: m.id,
    fromId: m.fromId,
    toId: m.toId,
    fromName: userMap.get(m.fromId)?.name ?? "Unknown",
    toName: userMap.get(m.toId)?.name ?? "Unknown",
    content: m.content,
    read: m.read,
    createdAt: m.createdAt.toISOString(),
  })));
});

router.post("/", async (req, res) => {
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid data" });
    return;
  }
  const [msg] = await db.insert(messagesTable).values({
    fromId: parsed.data.fromId,
    toId: parsed.data.toId,
    content: parsed.data.content,
    read: false,
  }).returning();

  const users = await db.select().from(usersTable);
  const userMap = new Map(users.map(u => [u.id, u]));

  res.status(201).json({
    id: msg.id,
    fromId: msg.fromId,
    toId: msg.toId,
    fromName: userMap.get(msg.fromId)?.name ?? "Unknown",
    toName: userMap.get(msg.toId)?.name ?? "Unknown",
    content: msg.content,
    read: msg.read,
    createdAt: msg.createdAt.toISOString(),
  });
});

export default router;
