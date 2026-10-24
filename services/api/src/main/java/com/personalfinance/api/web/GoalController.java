package com.personalfinance.api.web;

import com.personalfinance.api.dto.goals.*;
import com.personalfinance.api.service.GoalService;
import com.personalfinance.api.security.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

  private final GoalService goalService;

  public GoalController(GoalService goalService) {
    this.goalService = goalService;
  }

  @PostMapping
  public ResponseEntity<GoalResponse> create(@Valid @RequestBody GoalCreateRequest request) {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(goalService.create(userId, request));
  }

  @GetMapping
  public ResponseEntity<List<GoalResponse>> list() {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(goalService.list(userId));
  }

  @GetMapping("/{id}")
  public ResponseEntity<GoalResponse> getById(@PathVariable("id") String id) {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(goalService.getById(userId, id));
  }

  @PatchMapping("/{id}")
  public ResponseEntity<GoalResponse> update(
      @PathVariable("id") String id,
      @RequestBody GoalUpdateRequest request
  ) {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(goalService.update(userId, id, request));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<Void> delete(@PathVariable("id") String id) {
    String userId = SecurityUtils.currentUserId();
    goalService.delete(userId, id);
    return ResponseEntity.ok().build();
  }

  @PostMapping("/{id}/contributions")
  public ResponseEntity<GoalResponse> addContribution(
      @PathVariable("id") String id,
      @Valid @RequestBody ContributionRequest request
  ) {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(goalService.addContribution(userId, id, request));
  }
}

