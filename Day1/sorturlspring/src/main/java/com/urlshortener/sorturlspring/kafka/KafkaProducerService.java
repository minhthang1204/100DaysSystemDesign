package com.urlshortener.sorturlspring.kafka;

import com.urlshortener.sorturlspring.config.AppProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaProducerService {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final AppProperties props;

    /**
     * Fire-and-forget — không throw để tránh block redirect
     */
    public void publishClickEvent(String shortCode) {
        String payload = """
            {"shortCode":"%s","timestamp":%d}
            """.formatted(shortCode, System.currentTimeMillis()).strip();

        kafkaTemplate.send(props.getKafkaTopic(), shortCode, payload)
                .whenComplete((result, ex) -> {
                    if (ex != null) {
                        log.warn("[Kafka] Failed to publish click event for {}: {}", shortCode, ex.getMessage());
                    }
                });
    }
}
