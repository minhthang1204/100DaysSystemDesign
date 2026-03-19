package com.urlshortener.sorturlspring.service;

import com.urlshortener.sorturlspring.config.AppProperties;
import org.springframework.stereotype.Component;

/**
 * Snowflake-style ID Generator — same logic as Node.js v2
 *
 * 41 bits timestamp | 10 bits workerId | 12 bits sequence
 * Sau đó encode Base62 → short code ~8 ký tự, URL-safe
 */
@Component
public class SnowflakeIdGenerator {
    private static final long EPOCH         = 1_700_000_000_000L;
    private static final long WORKER_BITS   = 10L;
    private static final long SEQUENCE_BITS = 12L;
    private static final long MAX_SEQUENCE  = ~(-1L << SEQUENCE_BITS); // 4095
    private static final long WORKER_SHIFT  = SEQUENCE_BITS;
    private static final long TIMESTAMP_SHIFT = SEQUENCE_BITS + WORKER_BITS;

    private static final String BASE62 =
            "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

    private final long workerId;
    private long lastTimestamp = -1L;
    private long sequence      = 0L;

    public SnowflakeIdGenerator(AppProperties props) {
        this.workerId = props.getWorkerId() & 0x3FFL;
    }

    public synchronized String nextCode() {
        long now = System.currentTimeMillis() - EPOCH;

        if (now == lastTimestamp) {
            sequence = (sequence + 1) & MAX_SEQUENCE;
            if (sequence == 0) {
                // sequence exhausted — spin wait for next ms
                while (now <= lastTimestamp) {
                    now = System.currentTimeMillis() - EPOCH;
                }
            }
        } else {
            sequence = 0L;
        }

        lastTimestamp = now;

        long id = (now << TIMESTAMP_SHIFT)
                | (workerId << WORKER_SHIFT)
                | sequence;

        return toBase62(id);
    }

    private String toBase62(long num) {
        if (num == 0) return "0";
        StringBuilder sb = new StringBuilder();
        while (num > 0) {
            sb.insert(0, BASE62.charAt((int)(num % 62)));
            num /= 62;
        }
        return sb.toString();
    }

}
