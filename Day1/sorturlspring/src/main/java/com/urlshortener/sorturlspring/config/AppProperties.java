package com.urlshortener.sorturlspring.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import lombok.Data;

@Data
@Component
@ConfigurationProperties(prefix = "app")
public class AppProperties {
    private String baseUrl;
    private long cacheTtl;
    private int workerId;
    private String kafkaTopic;
    private RateLimit rateLimit = new RateLimit();

    @Data
    public static class RateLimit {
        private int capacity = 10;
        private int refillSeconds = 60;
    }
}
