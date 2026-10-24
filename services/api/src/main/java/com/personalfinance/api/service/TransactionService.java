package com.personalfinance.api.service;

import com.personalfinance.api.dto.PagedResponse;
import com.personalfinance.api.dto.transactions.*;
import com.personalfinance.api.model.*;
import com.personalfinance.api.repo.GoalRepository;
import com.personalfinance.api.repo.TransactionRepository;
import com.personalfinance.api.repo.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

@Service
public class TransactionService {

  private final TransactionRepository transactionRepository;
  private final GoalRepository goalRepository;
  private final UserRepository userRepository;
  private final MongoTemplate mongoTemplate;

  public TransactionService(
      TransactionRepository transactionRepository,
      GoalRepository goalRepository,
      UserRepository userRepository,
      MongoTemplate mongoTemplate
  ) {
    this.transactionRepository = transactionRepository;
    this.goalRepository = goalRepository;
    this.userRepository = userRepository;
    this.mongoTemplate = mongoTemplate;
  }

  public TransactionResponse create(String userId, TransactionCreateRequest request) {
    // Verify user exists early (also helps avoid leaking IDs)
    userRepository.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));

    if (request.type == TransactionType.SAVINGS) {
      if (request.goalId == null || request.goalId.isBlank()) {
        throw new IllegalArgumentException("goalId is required for SAVINGS");
      }
      Goal goal = goalRepository.findById(request.goalId)
          .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
      if (!goal.getUserId().equals(userId)) {
        throw new IllegalArgumentException("Goal does not belong to user");
      }

      Goal updatedGoal = applyGoalDelta(goal, request.amount, false);
      goalRepository.save(updatedGoal);
    }

    Transaction tx = new Transaction();
    tx.setUserId(userId);
    tx.setType(request.type);
    tx.setAmount(request.amount);
    tx.setCategory(request.category);
    tx.setDate(request.date != null ? request.date : Instant.now());
    tx.setGoalId(request.type == TransactionType.SAVINGS ? request.goalId : null);
    tx.setCreatedAt(Instant.now());

    tx = transactionRepository.save(tx);
    return toResponse(tx);
  }

  public TransactionResponse update(String userId, String transactionId, TransactionUpdateRequest request) {
    Transaction existing = transactionRepository.findById(transactionId)
        .orElseThrow(() -> new java.util.NoSuchElementException("Transaction not found"));
    if (!existing.getUserId().equals(userId)) {
      throw new IllegalArgumentException("Transaction does not belong to user");
    }

    // Compute goal deltas if needed
    TransactionType oldType = existing.getType();
    String oldGoalId = existing.getGoalId();
    double oldAmount = existing.getAmount() != null ? existing.getAmount() : 0.0;

    // Update mutable fields (partial update)
    TransactionType newType = request.type != null ? request.type : existing.getType();
    Double newAmount = request.amount != null ? request.amount : existing.getAmount();
    String newCategory = request.category != null ? request.category : existing.getCategory();
    Instant newDate = request.date != null ? request.date : existing.getDate();
    String newGoalId = request.goalId != null ? request.goalId : existing.getGoalId();

    if (newType == TransactionType.SAVINGS) {
      if (newGoalId == null || newGoalId.isBlank()) {
        throw new IllegalArgumentException("goalId is required for SAVINGS");
      }
      Goal goal = goalRepository.findById(newGoalId)
          .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
      if (!goal.getUserId().equals(userId)) {
        throw new IllegalArgumentException("Goal does not belong to user");
      }
    } else {
      newGoalId = null;
    }

    // Apply old delta removal if old was SAVINGS
    if (oldType == TransactionType.SAVINGS && oldGoalId != null) {
      Goal oldGoal = goalRepository.findById(oldGoalId)
          .orElseThrow(() -> new IllegalArgumentException("Old goal not found"));
      applyGoalDelta(oldGoal, oldAmount, true);
      goalRepository.save(oldGoal);
    }

    // Apply new delta addition if new is SAVINGS
    if (newType == TransactionType.SAVINGS && newGoalId != null) {
      Goal newGoal = goalRepository.findById(newGoalId)
          .orElseThrow(() -> new IllegalArgumentException("New goal not found"));
      applyGoalDelta(newGoal, newAmount, false);
      goalRepository.save(newGoal);
    }

    existing.setType(newType);
    existing.setAmount(newAmount);
    existing.setCategory(newCategory);
    existing.setDate(newDate);
    existing.setGoalId(newGoalId);

    existing = transactionRepository.save(existing);
    return toResponse(existing);
  }

  public void delete(String userId, String transactionId) {
    Transaction existing = transactionRepository.findById(transactionId)
        .orElseThrow(() -> new java.util.NoSuchElementException("Transaction not found"));
    if (!existing.getUserId().equals(userId)) {
      throw new IllegalArgumentException("Transaction does not belong to user");
    }

    if (existing.getType() == TransactionType.SAVINGS && existing.getGoalId() != null) {
      Goal goal = goalRepository.findById(existing.getGoalId())
          .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
      applyGoalDelta(goal, existing.getAmount(), true);
      goalRepository.save(goal);
    }

    transactionRepository.delete(existing);
  }

  public TransactionResponse getById(String userId, String transactionId) {
    Transaction tx = transactionRepository.findById(transactionId)
        .orElseThrow(() -> new java.util.NoSuchElementException("Transaction not found"));
    if (!tx.getUserId().equals(userId)) {
      throw new IllegalArgumentException("Transaction does not belong to user");
    }
    return toResponse(tx);
  }

  public PagedResponse<TransactionResponse> list(
      String userId,
      TransactionType type,
      String category,
      Instant startDate,
      Instant endDate,
      String search,
      int page,
      int pageSize
  ) {
    Criteria criteria = Criteria.where("userId").is(userId);
    if (type != null) criteria = criteria.and("type").is(type);
    if (category != null && !category.isBlank()) criteria = criteria.and("category").is(category);
    if (startDate != null) criteria = criteria.and("date").gte(startDate);
    if (endDate != null) criteria = criteria.and("date").lte(endDate);
    if (search != null && !search.isBlank()) {
      // Simple free-text search across category only (fast enough; can be expanded)
      criteria = criteria.and("category").regex(".*" + java.util.regex.Pattern.quote(search) + ".*", "i");
    }

    Query countQuery = new Query(criteria);
    long total = mongoTemplate.count(countQuery, Transaction.class);

    Query query = new Query(criteria);
    query.with(Sort.by(Sort.Direction.DESC, "date"));
    int safePage = Math.max(0, page);
    int safePageSize = Math.min(Math.max(1, pageSize), 100);
    query.skip((long) safePage * safePageSize).limit(safePageSize);

    List<Transaction> txs = mongoTemplate.find(query, Transaction.class);
    List<TransactionResponse> items = new ArrayList<>();
    for (Transaction tx : txs) {
      items.add(toResponse(tx));
    }
    return new PagedResponse<>(items, total, safePage, safePageSize);
  }

  private Goal applyGoalDelta(Goal goal, Double amount, boolean isRemoval) {
    double current = goal.getSavedAmount() != null ? goal.getSavedAmount() : 0.0;
    double delta = amount != null ? amount : 0.0;
    goal.setSavedAmount(current + (isRemoval ? -delta : delta));
    goal.setUpdatedAt(Instant.now());
    return goal;
  }

  private TransactionResponse toResponse(Transaction tx) {
    TransactionResponse resp = new TransactionResponse();
    resp.id = tx.getId();
    resp.type = tx.getType();
    resp.amount = tx.getAmount();
    resp.category = tx.getCategory();
    resp.date = tx.getDate();
    resp.goalId = tx.getGoalId();
    resp.createdAt = tx.getCreatedAt();
    return resp;
  }
}

