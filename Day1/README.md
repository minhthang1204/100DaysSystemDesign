# URL Shortener — Spring Boot vs NestJS

Cùng architect v2: MongoDB + Redis + Kafka + Snowflake ID Generator

## Cấu trúc

```
url-shortener/
├── spring-boot/    # Java 21, port 8080
└── nestjs/         # Node.js 20, port 3000
```

---

## Chạy Spring Boot

```bash
cd spring-boot
docker-compose up --build
```

Test:
```bash
# Tạo short link
curl -X POST http://localhost:8080/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/very/long/path"}'

# Redirect
curl -L http://localhost:8080/{shortCode}

# Stats
curl http://localhost:8080/{shortCode}/stats

# Health
curl http://localhost:8080/health
```

---

## Chạy NestJS

```bash
cd nestjs
cp .env.example .env
docker-compose up --build
```

Test:
```bash
# Tạo short link
curl -X POST http://localhost:3000/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/very/long/path"}'

# Redirect
curl -L http://localhost:3000/{shortCode}

# Stats
curl http://localhost:3000/{shortCode}/stats

# Health
curl http://localhost:3000/health
```

---

## So sánh nhanh

| | Spring Boot | NestJS |
|---|---|---|
| Language | Java 21 | TypeScript |
| Port | 8080 | 3000 |
| DI | Spring IoC | NestJS IoC |
| Rate limit | Bucket4j (in-memory) | @nestjs/throttler |
| Scheduling | @Scheduled | @Interval |
| Validation | Bean Validation | class-validator |
| ORM | Spring Data MongoDB | Mongoose |

Logic **hoàn toàn giống nhau**: Snowflake ID, Redis cache TTL, Kafka producer/consumer batch 5s, bulkWrite MongoDB.
