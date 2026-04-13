import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import channelsRouter from "./channels";
import { channelPostsRouter, postsRouter } from "./posts";
import messagesRouter from "./messages";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/channels", channelsRouter);
router.use("/channels/:channelId/posts", channelPostsRouter);
router.use("/posts", postsRouter);
router.use("/messages", messagesRouter);
router.use("/stats", statsRouter);

export default router;
