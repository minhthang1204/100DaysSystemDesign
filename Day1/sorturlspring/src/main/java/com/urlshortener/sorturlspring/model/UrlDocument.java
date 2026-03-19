package com.urlshortener.sorturlspring.model;

import lombok.Data;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Data
@Builder
@Document(collection = "urls")
public class UrlDocument {
    @Id
    private String id;

    @Indexed(unique = true)
    private String shortCode;

    @Indexed
    private String originalUrl;

    @Builder.Default
    private Instant createdAt = Instant.now();

    @Builder.Default
    private long clickCount = 0L;
}
