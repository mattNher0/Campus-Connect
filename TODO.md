# Campus Connect Local Launch TODO

## Information Gathered
- pnpm monorepo with React+Vite frontend and Express 5 backend
- Uses PostgreSQL + Drizzle ORM
- Node v22.17.0 and pnpm 10.33.0 are installed
- node_modules does NOT exist
- PostgreSQL is NOT installed
- Backend .env has DATABASE_URL but missing PORT
- Frontend has no .env file (needs PORT and BASE_PATH)

## Plan

### Step 1: Install Dependencies
- [ ] Run `pnpm install` at root

### Step 2: Configure Environment Variables
- [ ] Update `artifacts/api-server/.env` to add PORT
- [ ] Create `artifacts/campus-connect/.env` with PORT and BASE_PATH

### Step 3: Build Workspace Libraries
- [ ] Build lib packages (api-zod, api-client-react, db)

### Step 4: Database Setup
- [ ] Install PostgreSQL locally (or use Docker)
- [ ] Create database
- [ ] Run `drizzle-kit push` to initialize schema
- [ ] Seed data if needed

### Step 5: Launch Services
- [ ] Start API server
- [ ] Start frontend dev server

