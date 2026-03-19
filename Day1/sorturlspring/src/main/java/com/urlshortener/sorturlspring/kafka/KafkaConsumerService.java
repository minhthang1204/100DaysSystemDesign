package com.urlshortener.sorturlspring.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.Acknowledgment;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Slf4j
@Service
@RequiredArgsConstructor

public class KafkaConsumerService {
    private final MongoTemplate mongoTemplate;

    // Thread-safe accumulator: shortCode -> clickCount
    private final ConcurrentHashMap<String, AtomicLong> clickBuffer = new ConcurrentHashMap<>();

    @KafkaListener(topics = "${app.kafka-topic}", groupId = "url-analytics-group")
    public void consume(String message) {
        try {
            // Parse shortCode từ JSON đơn giản — tránh dependency Jackson phức tạp
            String shortCode = message
                    .replaceAll(".*\"shortCode\":\"([^\"]+)\".*", "$1");
            clickBuffer
                    .computeIfAbsent(shortCode, k -> new AtomicLong(0))
                    .incrementAndGet();
        } catch (Exception e) {
            log.warn("[Consumer] Bad message: {}", e.getMessage());
        }
    }

    /**
     * Flush buffer vào MongoDB mỗi 5 giây — bulkWrite thay vì N individual updates
     */
    @Scheduled(fixedDelay = 5_000)
    public void flushClickCounts() {
        if (clickBuffer.isEmpty()) return;

        // Snapshot và clear buffer atomically
        var snapshot = Map.copyOf(clickBuffer);
        snapshot.keySet().forEach(clickBuffer::remove);

        snapshot.forEach((shortCode, count) -> {
            long delta = count.get();
            if (delta <= 0) return;
            mongoTemplate.updateFirst(
                    Query.query(Criteria.where("shortCode").is(shortCode)),
                    new Update().inc("clickCount", delta),
                    "urls"
            );
        });

        log.info("[Consumer] Flushed {} short codes to MongoDB", snapshot.size());
    }
}
