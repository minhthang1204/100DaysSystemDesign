# URL Shortener — Next.js Frontend

Giao diện web cho URL Shortener, hỗ trợ switch giữa Spring Boot và NestJS BE.

## Tính năng

- **Home** `/` — tạo short link, copy, test redirect
- **Dashboard** `/dashboard` — liệt kê tất cả link, search, refresh click count
- **Stats** `/stats/:code` — xem chi tiết click count, redirect test

## Chạy local

```bash
# 1. Cài dependencies
npm install

# 2. Tạo .env.local
cp .env.local.example .env.local

# Chỉnh sửa .env.local:
# → Spring Boot: NEXT_PUBLIC_API_URL=http://localhost:8080
# → NestJS:      NEXT_PUBLIC_API_URL=http://localhost:3000

# 3. Chạy dev server (port 4000)
npm run dev
```

## Chạy với Docker

```bash
# Spring Boot BE
docker-compose up --build

# NestJS BE
docker-compose -f docker-compose.yml -f docker-compose.nestjs.yml up --build
```

## Cấu trúc

```
src/
├── app/
│   ├── page.tsx              # Home — tạo short link
│   ├── dashboard/page.tsx    # Dashboard
│   ├── stats/[code]/page.tsx # Stats chi tiết
│   ├── layout.tsx
│   ├── loading.tsx
│   ├── error.tsx
│   └── not-found.tsx
├── components/
│   ├── Navbar.tsx
│   ├── ShortenForm.tsx
│   ├── LinkCard.tsx
│   └── StatsCard.tsx
└── lib/
    ├── api.ts     # API client — switch BE qua NEXT_PUBLIC_API_URL
    └── types.ts
```

## Switch giữa 2 BE

Chỉ cần đổi 2 biến trong `.env.local`:

| BE           | NEXT_PUBLIC_API_URL         | NEXT_PUBLIC_BE_NAME |
|--------------|-----------------------------|---------------------|
| Spring Boot  | http://localhost:8080       | Spring Boot         |
| NestJS       | http://localhost:3000       | NestJS              |
