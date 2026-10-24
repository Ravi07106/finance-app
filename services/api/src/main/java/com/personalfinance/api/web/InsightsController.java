package com.personalfinance.api.web;

import com.personalfinance.api.dto.insights.InsightsResponse;
import com.personalfinance.api.service.InsightsService;
import com.personalfinance.api.security.SecurityUtils;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/api/insights")
public class InsightsController {

  private final InsightsService insightsService;

  public InsightsController(InsightsService insightsService) {
    this.insightsService = insightsService;
  }

  @GetMapping
  public ResponseEntity<InsightsResponse> insights(
      @RequestParam(required = false)
      @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant startDate,
      @RequestParam(required = false)
      @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant endDate
  ) {
    Instant effectiveEnd = endDate != null ? endDate : Instant.now();
    Instant effectiveStart = startDate != null ? startDate : effectiveEnd.minus(30, ChronoUnit.DAYS);
    String userId = SecurityUtils.currentUserId();

    List<String> suggestions = insightsService.generateInsights(userId, effectiveStart, effectiveEnd);
    return ResponseEntity.ok(new InsightsResponse(suggestions));
  }
}

