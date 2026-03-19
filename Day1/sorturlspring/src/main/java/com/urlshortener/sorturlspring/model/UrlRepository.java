package com.urlshortener.sorturlspring.model;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface UrlRepository extends MongoRepository<UrlDocument, String> {
    Optional<UrlDocument> findByShortCode(String shortCode);
    Optional<UrlDocument> findByOriginalUrl(String originalUrl);
}
