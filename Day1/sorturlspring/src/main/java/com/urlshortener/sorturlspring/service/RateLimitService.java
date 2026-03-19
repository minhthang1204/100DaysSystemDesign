package com.urlshortener.sorturlspring.service;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import com.urlshortener.sorturlspring.config.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class RateLimitService {

    private final AppProperties props;

    // Per-IP bucket cache — in production dùng Redis-backed Bucket4j
    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    public boolean tryConsume(String ip) {
        return buckets
                .computeIfAbsent(ip, k -> newBucket())
                .tryConsume(1);
    }

    private Bucket newBucket() {
        Bandwidth limit = Bandwidth.builder()
                .capacity(props.getRateLimit().getCapacity())
                .refillGreedy(
                        props.getRateLimit().getCapacity(),
                        Duration.ofSeconds(props.getRateLimit().getRefillSeconds())
                )
                .build();
        return Bucket.builder().addLimit(limit).build();
    }
}
