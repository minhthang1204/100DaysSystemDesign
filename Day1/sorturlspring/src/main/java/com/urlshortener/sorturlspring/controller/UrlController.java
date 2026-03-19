package com.urlshortener.sorturlspring.controller;

import com.urlshortener.sorturlspring.config.AppProperties;
import com.urlshortener.sorturlspring.service.RateLimitService;
import com.urlshortener.sorturlspring.service.UrlService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class UrlController {

    private final UrlService       urlService;
    private final RateLimitService rateLimitService;
    private final AppProperties    props;

    // ── POST /shorten ─────────────────────────────────────────────────────────
    @PostMapping("/shorten")
    public ResponseEntity<?> shorten(
            @Valid @RequestBody ShortenRequest req,
            HttpServletRequest httpReq) {

        // Rate limit check
        String ip = httpReq.getRemoteAddr();
        if (!rateLimitService.tryConsume(ip)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Too many requests, please try again later."));
        }

        // Validate URL format
        try { new URI(req.getUrl()).toURL(); }
        catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid URL format"));
        }

        String shortCode = urlService.createShortUrl(req.getUrl());
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "shortUrl",  props.getBaseUrl() + "/" + shortCode,
                "shortCode", shortCode
        ));
    }

    // ── GET /{code} ───────────────────────────────────────────────────────────
    // 302 — không cache browser, analytics hoạt động
    @GetMapping("/{code}")
    public ResponseEntity<?> redirect(@PathVariable String code) {
        return urlService.resolveShortUrl(code)
                .map(originalUrl -> ResponseEntity
                        .status(HttpStatus.FOUND)
                        .header(HttpHeaders.LOCATION, originalUrl)
                        .<Void>build())
                .orElse(ResponseEntity.notFound().build());
    }

    // ── GET /{code}/stats ─────────────────────────────────────────────────────
    @GetMapping("/{code}/stats")
    public ResponseEntity<?> stats(@PathVariable String code) {
        return urlService.getStats(code)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ── Health ────────────────────────────────────────────────────────────────
    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok(Map.of("status", "ok", "version", "spring-boot"));
    }

    // ── DTO ───────────────────────────────────────────────────────────────────
    @Data
    public static class ShortenRequest {
        @NotBlank(message = "url is required")
        private String url;
    }
}
