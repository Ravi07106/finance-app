package com.personalfinance.api.web;

import com.personalfinance.api.dto.PagedResponse;
import com.personalfinance.api.dto.transactions.*;
import com.personalfinance.api.model.TransactionType;
import com.personalfinance.api.service.TransactionService;
import com.personalfinance.api.security.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

  private final TransactionService transactionService;

  public TransactionController(TransactionService transactionService) {
    this.transactionService = transactionService;
  }

  @PostMapping
  public ResponseEntity<TransactionResponse> create(@Valid @RequestBody TransactionCreateRequest request) {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(transactionService.create(userId, request));
  }

  @GetMapping
  public ResponseEntity<PagedResponse<TransactionResponse>> list(
      @RequestParam(required = false) String type,
      @RequestParam(required = false) String category,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant startDate,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant endDate,
      @RequestParam(required = false) String search,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int pageSize
  ) {
    String userId = SecurityUtils.currentUserId();
    TransactionType txType = null;
    if (type != null && !type.isBlank()) {
      txType = TransactionType.valueOf(type.toUpperCase());
    }
    return ResponseEntity.ok(transactionService.list(userId, txType, category, startDate, endDate, search, page, pageSize));
  }

  @GetMapping("/{id}")
  public ResponseEntity<TransactionResponse> getById(@PathVariable("id") String id) {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(transactionService.getById(userId, id));
  }

  @PatchMapping("/{id}")
  public ResponseEntity<TransactionResponse> update(
      @PathVariable("id") String id,
      @RequestBody TransactionUpdateRequest request
  ) {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(transactionService.update(userId, id, request));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> delete(@PathVariable("id") String id) {
    String userId = SecurityUtils.currentUserId();
    transactionService.delete(userId, id);
    return ResponseEntity.ok().build();
  }
}

