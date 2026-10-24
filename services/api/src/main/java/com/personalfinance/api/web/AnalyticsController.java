package com.personalfinance.api.web;

import com.personalfinance.api.dto.analytics.*;
import com.personalfinance.api.service.AnalyticsService;
import com.personalfinance.api.security.SecurityUtils;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

  private final AnalyticsService analyticsService;

  public AnalyticsController(AnalyticsService analyticsService) {
    this.analyticsService = analyticsService;
  }

  @GetMapping("/monthly")
  public ResponseEntity<MonthlyAnalyticsResponse> monthly(@RequestParam String month) {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(analyticsService.monthly(userId, month));
  }

  @GetMapping("/summary")
  public ResponseEntity<SummaryAnalyticsResponse> summary(
      @RequestParam(required = false)
      @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant startDate,
      @RequestParam(required = false)
      @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant endDate
  ) {
    String userId = SecurityUtils.currentUserId();
    Instant effectiveEnd = endDate != null ? endDate : Instant.now();
    Instant effectiveStart = startDate != null ? startDate : effectiveEnd.minusSeconds(30L * 24 * 3600);
    return ResponseEntity.ok(analyticsService.summary(userId, effectiveStart, effectiveEnd));
  }
}

