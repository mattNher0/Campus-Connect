import { Router } from "express";
import { db } from "@workspace/db";
import { postsTable, usersTable } from "@workspace/db";
import { eq, and, isNull, count } from "drizzle-orm";
import {
  CreatePostBody, CreatePostParams, ListChannelPostsParams, ListChannelPostsQueryParams,
  GetPostParams, DeletePostParams, CreateReplyBody, CreateReplyParams, ResolvePostParams,
} from "@workspace/api-zod";

const router = Router({ mergeParams: true });

async function formatPost(post: typeof postsTable.$inferSelect, replyCounts: Map<number, number>, author: typeof usersTable.$inferSelect) {
  return {
    id: post.id,
    channelId: post.channelId,
    authorId: post.authorId,
    authorName: author.name,
    authorRole: author.role,
    parentId: post.parentId ?? null,
    type: post.type,
    title: post.title ?? null,
    content: post.content,
    resolved: post.resolved,
    replyCount: replyCounts.get(post.id) ?? 0,
    createdAt: post.createdAt.toISOString(),
  };
}

const channelPostsRouter = Router({ mergeParams: true });

channelPostsRouter.get("/", async (req, res) => {
  const paramsP = ListChannelPostsParams.safeParse({ channelId: Number(req.params.channelId) });
  const queryP = ListChannelPostsQueryParams.safeParse(req.query);
  if (!paramsP.success || !queryP.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }
  const { channelId } = paramsP.data;
  const { type } = queryP.data;

  const conditions = [eq(postsTable.channelId, channelId), isNull(postsTable.parentId)];
  if (type) conditions.push(eq(postsTable.type, type));

  const posts = await db.select().from(postsTable)
    .where(and(...conditions))
    .orderBy(postsTable.createdAt);

  const authors = await db.select().from(usersTable);
  const authorMap = new Map(authors.map(a => [a.id, a]));

  const replyCounts = await db.select({ parentId: postsTable.parentId, cnt: count() })
    .from(postsTable)
    .where(and(eq(postsTable.channelId, channelId)))
    .groupBy(postsTable.parentId);
  const replyCountMap = new Map(replyCounts.filter(r => r.parentId).map(r => [r.parentId!, Number(r.cnt)]));

  const result = await Promise.all(posts.map(p => formatPost(p, replyCountMap, authorMap.get(p.authorId)!)));
  res.json(result);
});

channelPostsRouter.post("/", async (req, res) => {
  const paramsP = CreatePostParams.safeParse({ channelId: Number(req.params.channelId) });
  const bodyP = CreatePostBody.safeParse(req.body);
  if (!paramsP.success || !bodyP.success) {
    res.status(400).json({ error: "Invalid data" });
    return;
  }
  const [post] = await db.insert(postsTable).values({
    channelId: paramsP.data.channelId,
    authorId: bodyP.data.authorId,
    type: bodyP.data.type,
    title: bodyP.data.title ?? null,
    content: bodyP.data.content,
    resolved: false,
  }).returning();

  const [author] = await db.select().from(usersTable).where(eq(usersTable.id, post.authorId));
  res.status(201).json(await formatPost(post, new Map(), author));
});

const postsRouter = Router();

postsRouter.get("/:id", async (req, res) => {
  const parsed = GetPostParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, parsed.data.id));
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  const replies = await db.select().from(postsTable)
    .where(eq(postsTable.parentId, post.id))
    .orderBy(postsTable.createdAt);

  const authors = await db.select().from(usersTable);
  const authorMap = new Map(authors.map(a => [a.id, a]));

  const formattedPost = await formatPost(post, new Map([[post.id, replies.length]]), authorMap.get(post.authorId)!);
  const formattedReplies = await Promise.all(replies.map(r => formatPost(r, new Map(), authorMap.get(r.authorId)!)));

  res.json({ ...formattedPost, replies: formattedReplies });
});

postsRouter.delete("/:id", async (req, res) => {
  const parsed = DeletePostParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(postsTable).where(eq(postsTable.id, parsed.data.id));
  res.json({ success: true });
});

postsRouter.post("/:postId/replies", async (req, res) => {
  const paramsP = CreateReplyParams.safeParse({ postId: Number(req.params.postId) });
  const bodyP = CreateReplyBody.safeParse(req.body);
  if (!paramsP.success || !bodyP.success) {
    res.status(400).json({ error: "Invalid data" });
    return;
  }
  const [parent] = await db.select().from(postsTable).where(eq(postsTable.id, paramsP.data.postId));
  if (!parent) {
    res.status(404).json({ error: "Post not found" });
    return;
  }
  const [reply] = await db.insert(postsTable).values({
    channelId: parent.channelId,
    authorId: bodyP.data.authorId,
    parentId: parent.id,
    type: parent.type,
    content: bodyP.data.content,
    resolved: false,
  }).returning();

  const [author] = await db.select().from(usersTable).where(eq(usersTable.id, reply.authorId));
  res.status(201).json(await formatPost(reply, new Map(), author));
});

postsRouter.post("/:postId/resolve", async (req, res) => {
  const parsed = ResolvePostParams.safeParse({ postId: Number(req.params.postId) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [post] = await db.update(postsTable)
    .set({ resolved: true })
    .where(eq(postsTable.id, parsed.data.postId))
    .returning();
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }
  const replies = await db.select().from(postsTable).where(eq(postsTable.parentId, post.id));
  const [author] = await db.select().from(usersTable).where(eq(usersTable.id, post.authorId));
  res.json(await formatPost(post, new Map([[post.id, replies.length]]), author));
});

export { channelPostsRouter, postsRouter };
