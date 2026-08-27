# Infrastructure — SortURL

Docker Compose chạy MongoDB + Redis + Kafka trên local.
App backend (NestJS / Spring Boot) chạy trực tiếp trên host, kết nối vào services qua localhost.

## Cấu trúc

```
infrastructure/
├── docker-compose.yml   # Services config
├── .env                 # Credentials cho Docker services
├── .env.app             # Config cho app backend chạy trên host
├── Makefile             # Shortcuts
└── README.md
```

## Khởi động

```bash
# 1. Start tất cả services
make up
# hoặc: docker-compose up -d

# 2. Kiểm tra status
make status

# 3. Đợi tất cả healthy rồi chạy app backend
```

## Chạy app backend

### NestJS
```bash
cd ../sorturl-nest-js
cp ../infrastructure/.env.app .env
yarn install
yarn build
node dist/main
```

### Spring Boot
```bash
cd ../sorturl-spring-boot
# Copy biến môi trường vào application.yml hoặc dùng .env
./mvnw spring-boot:run
```

## Debug

```bash
# Vào MongoDB shell
make mongo-shell

# Test Redis
make redis-ping

# Xem Redis keys đang cache
make redis-keys

# List Kafka topics
make kafka-topics

# Xem logs realtime
make logs
```

## Ports được expose

| Service    | Port  | Dùng để                        |
|------------|-------|-------------------------------|
| MongoDB    | 27017 | App connect: localhost:27017  |
| Redis      | 6379  | App connect: localhost:6379   |
| Kafka      | 9092  | App connect: localhost:9092   |
| Zookeeper  | 2181  | Kafka internal (không cần dùng trực tiếp) |

## Tại sao 2 Kafka listeners?

```
PLAINTEXT_HOST://localhost:9092   ← App backend trên host dùng cái này
PLAINTEXT://kafka:29092           ← Containers trong Docker network dùng cái này
```

Nếu chỉ có 1 listener `localhost:9092`, khi container khác muốn kết nối Kafka sẽ không resolve được `localhost`.

## Reset sạch

```bash
# Xóa hết data, tạo lại từ đầu
make clean-all
make up
```
