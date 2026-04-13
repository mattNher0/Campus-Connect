# CampusConnect

## Overview

A university campus communication platform connecting students and teachers. Built as a pnpm monorepo with a React + Vite frontend and Express 5 API backend.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/campus-connect)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **State management**: Zustand (user auth/session in localStorage)
- **Build**: esbuild (CJS bundle)

## Features

- **Multi-user demo**: Select any seeded user (students/teachers) to experience different roles
- **Channels**: Course/department discussion spaces (announcements, discussions, questions)
- **Posts & Replies**: Threaded discussions with question resolution
- **Direct Messaging**: Private conversations between any two users
- **People Directory**: Browse all campus members by role
- **Dashboard**: Activity feed, stats, unread counts

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Database Schema

- `users` — students and teachers with role, department, avatarUrl
- `channels` — course/department discussion spaces
- `posts` — posts (announcements/discussions/questions) and replies (parentId nullable)
- `messages` — direct messages between users

## Seeded Data

- 3 teachers: Dr. Sarah Chen (CS), Prof. Marcus Webb (Math), Dr. Amara Okonkwo (Biology)
- 5 students: Alex Rivera, Jamie Park, Sam Torres, Priya Patel, Chris Morgan
- 5 channels: CS101, CS401, MATH201, BIO301, General Announcements
- 10 top-level posts + 5 replies + 8 direct messages

## API Routes

All routes are prefixed with `/api`:
- `/users` — CRUD users
- `/channels` — CRUD channels
- `/channels/:channelId/posts` — list/create posts in channel
- `/posts/:id` — get/delete post with replies
- `/posts/:postId/replies` — create reply
- `/posts/:postId/resolve` — mark question as resolved
- `/messages` — direct messages (list, send)
- `/messages/conversations` — conversation summaries per user
- `/stats/dashboard` — dashboard stats
- `/stats/recent-activity` — recent activity feed
