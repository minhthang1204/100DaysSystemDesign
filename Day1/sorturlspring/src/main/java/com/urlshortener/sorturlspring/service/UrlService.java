package com.urlshortener.sorturlspring.service;

import com.urlshortener.sorturlspring.config.AppProperties;
import com.urlshortener.sorturlspring.kafka.KafkaProducerService;
import com.urlshortener.sorturlspring.model.UrlDocument;
import com.urlshortener.sorturlspring.model.UrlRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UrlService {
    private final UrlRepository        urlRepository;
    private final StringRedisTemplate  redis;
    private final SnowflakeIdGenerator idGenerator;
    private final KafkaProducerService  kafkaProducer;
    private final AppProperties         props;

    private static final String CACHE_PREFIX = "url:";

    // ── Shorten ───────────────────────────────────────────────────────────────

    public String createShortUrl(String originalUrl) {
        // 1. Dedup — cùng URL dài trả về code cũ
        Optional<UrlDocument> existing = urlRepository.findByOriginalUrl(originalUrl);
        if (existing.isPresent()) {
            return existing.get().getShortCode();
        }

        // 2. Snowflake ID → Base62 short code
        String shortCode = idGenerator.nextCode();

        // 3. Persist MongoDB
        urlRepository.save(
                UrlDocument.builder()
                        .shortCode(shortCode)
                        .originalUrl(originalUrl)
                        .build()
        );

        // 4. Warm Redis cache ngay
        redis.opsForValue().set(
                CACHE_PREFIX + shortCode,
                originalUrl,
                Duration.ofSeconds(props.getCacheTtl())
        );

        return shortCode;
    }

    // ── Resolve ───────────────────────────────────────────────────────────────

    public Optional<String> resolveShortUrl(String shortCode) {
        String cacheKey = CACHE_PREFIX + shortCode;

        // 1. Cache hit
        String cached = redis.opsForValue().get(cacheKey);
        if (cached != null) {
            kafkaProducer.publishClickEvent(shortCode);
            return Optional.of(cached);
        }

        // 2. Cache miss → MongoDB
        Optional<UrlDocument> doc = urlRepository.findByShortCode(shortCode);
        if (doc.isEmpty()) return Optional.empty();

        String originalUrl = doc.get().getOriginalUrl();

        // 3. Write back
        redis.opsForValue().set(
                cacheKey,
                originalUrl,
                Duration.ofSeconds(props.getCacheTtl())
        );

        // 4. Analytics
        kafkaProducer.publishClickEvent(shortCode);

        return Optional.of(originalUrl);
    }

    // ── Stats ─────────────────────────────────────────────────────────────────

    public Optional<UrlDocument> getStats(String shortCode) {
        return urlRepository.findByShortCode(shortCode);
    }
}
