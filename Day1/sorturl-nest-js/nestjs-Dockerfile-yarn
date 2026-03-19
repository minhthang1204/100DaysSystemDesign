# ── Stage 1: Build ───────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

# Copy yarn.lock để tận dụng layer cache
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --silent

COPY . .
RUN yarn build

# ── Stage 2: Runtime ──────────────────────────────────────────────────────────
FROM node:20-alpine
WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --production --frozen-lockfile --silent

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main"]
