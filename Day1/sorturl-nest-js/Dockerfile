# ──────────────────────────────────────────────────────────────────────────────
# Stage 1: Build
# ──────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package.json package-lock.json ./

# Install tất cả dependencies để build
RUN npm ci

# Copy source code
COPY . .

# Build NestJS
RUN npm run build


# ──────────────────────────────────────────────────────────────────────────────
# Stage 2: Production
# ──────────────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Copy dependency files
COPY package.json package-lock.json ./

# Chỉ install production dependencies
RUN npm ci --omit=dev

# Copy compiled NestJS application
COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]