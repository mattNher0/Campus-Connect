import { Router } from "express";
import { db } from "@workspace/db";
import { channelsTable, postsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { CreateChannelBody, GetChannelParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  const channels = await db.select().from(channelsTable).orderBy(channelsTable.createdAt);
  const postCounts = await db.select({ channelId: postsTable.channelId, cnt: count() })
    .from(postsTable)
    .where(eq(postsTable.parentId, null as unknown as number))
    .groupBy(postsTable.channelId);
  const countMap = new Map(postCounts.map(p => [p.channelId, Number(p.cnt)]));
  res.json(channels.map(c => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
    postCount: countMap.get(c.id) ?? 0,
  })));
});

router.post("/", async (req, res) => {
  const parsed = CreateChannelBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [channel] = await db.insert(channelsTable).values(parsed.data).returning();
  res.status(201).json({ ...channel, createdAt: channel.createdAt.toISOString(), postCount: 0 });
});

router.get("/:id", async (req, res) => {
  const parsed = GetChannelParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues });
    return;
  }
  const [channel] = await db.select().from(channelsTable).where(eq(channelsTable.id, parsed.data.id));
  if (!channel) {
    res.status(404).json({ error: "Channel not found" });
    return;
  }
  const [{ cnt }] = await db.select({ cnt: count() }).from(postsTable)
    .where(eq(postsTable.channelId, channel.id));
  res.json({ ...channel, createdAt: channel.createdAt.toISOString(), postCount: Number(cnt) });
});

export default router;
