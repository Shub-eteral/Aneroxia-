FROM node:20-alpine AS base

WORKDIR /app

COPY package.json pnpm-workspace.yaml turbo.json ./
COPY apps/frontend/package.json ./apps/frontend/
COPY packages/ ./packages/

RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

COPY apps/frontend/ ./apps/frontend/
RUN pnpm --filter frontend build

EXPOSE 3000

CMD ["pnpm", "--filter", "frontend", "start"]