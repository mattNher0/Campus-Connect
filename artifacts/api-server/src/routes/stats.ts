import { Router } from "express";
import { db } from "@workspace/db";
import { channelsTable, postsTable, messagesTable, usersTable } from "@workspace/db";
import { eq, and, isNull, gte, desc, count } from "drizzle-orm";
import { GetDashboardStatsQueryParams, GetRecentActivityQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/dashboard", async (req, res) => {
  const parsed = GetDashboardStatsQueryParams.safeParse({ userId: Number(req.query.userId) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  const { userId } = parsed.data;

  const [{ cnt: totalChannels }] = await db.select({ cnt: count() }).from(channelsTable);
  const [{ cnt: totalPosts }] = await db.select({ cnt: count() }).from(postsTable).where(isNull(postsTable.parentId));
  const [{ cnt: unresolvedQuestions }] = await db.select({ cnt: count() }).from(postsTable)
    .where(and(eq(postsTable.type, "question"), eq(postsTable.resolved, false), isNull(postsTable.parentId)));
  const [{ cnt: unreadMessages }] = await db.select({ cnt: count() }).from(messagesTable)
    .where(and(eq(messagesTable.toId, userId), eq(messagesTable.read, false)));
  const [{ cnt: activeUsers }] = await db.select({ cnt: count() }).from(usersTable);
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [{ cnt: recentPostsCount }] = await db.select({ cnt: count() }).from(postsTable)
    .where(gte(postsTable.createdAt, since));

  res.json({
    totalChannels: Number(totalChannels),
    totalPosts: Number(totalPosts),
    unresolvedQuestions: Number(unresolvedQuestions),
    unreadMessages: Number(unreadMessages),
    activeUsers: Number(activeUsers),
    recentPostsCount: Number(recentPostsCount),
  });
});

router.get("/recent-activity", async (req, res) => {
  const parsed = GetRecentActivityQueryParams.safeParse({
    userId: req.query.userId ? Number(req.query.userId) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
  });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  const limit = parsed.data.limit ?? 20;

  const recentPosts = await db.select().from(postsTable)
    .orderBy(desc(postsTable.createdAt))
    .limit(limit);

  const users = await db.select().from(usersTable);
  const userMap = new Map(users.map(u => [u.id, u]));

  const channels = await db.select().from(channelsTable);
  const channelMap = new Map(channels.map(c => [c.id, c]));

  const activity = recentPosts.map(post => {
    const author = userMap.get(post.authorId);
    const channel = channelMap.get(post.channelId);
    const isReply = post.parentId !== null;
    let type: "post" | "reply" | "announcement" = isReply ? "reply" : post.type === "announcement" ? "announcement" : "post";
    let description = isReply
      ? `replied in ${channel?.name ?? "a channel"}`
      : `posted a ${post.type} in ${channel?.name ?? "a channel"}`;
    return {
      id: post.id,
      type,
      actorName: author?.name ?? "Unknown",
      actorRole: author?.role ?? "student",
      description,
      channelName: channel?.name ?? null,
      postId: isReply ? post.parentId : post.id,
      createdAt: post.createdAt.toISOString(),
    };
  });

  res.json(activity);
});

export default router;
