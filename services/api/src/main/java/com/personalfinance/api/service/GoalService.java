package com.personalfinance.api.service;

import com.personalfinance.api.dto.goals.*;
import com.personalfinance.api.model.Goal;
import com.personalfinance.api.model.ReminderEvent;
import com.personalfinance.api.model.ReminderEventStatus;
import com.personalfinance.api.dto.transactions.TransactionCreateRequest;
import com.personalfinance.api.model.TransactionType;
import com.personalfinance.api.repo.GoalRepository;
import com.personalfinance.api.repo.ReminderEventRepository;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class GoalService {

  private final GoalRepository goalRepository;
  private final ReminderEventRepository reminderEventRepository;
  private final TransactionService transactionService;

  public GoalService(
      GoalRepository goalRepository,
      ReminderEventRepository reminderEventRepository,
      TransactionService transactionService
  ) {
    this.goalRepository = goalRepository;
    this.reminderEventRepository = reminderEventRepository;
    this.transactionService = transactionService;
  }

  public GoalResponse create(String userId, GoalCreateRequest request) {
    Instant now = Instant.now();
    Goal goal = new Goal();
    goal.setUserId(userId);
    goal.setTitle(request.title);
    goal.setTargetAmount(request.targetAmount);
    goal.setSavedAmount(0.0);
    goal.setDeadline(request.deadline);
    goal.setCreatedAt(now);
    goal.setUpdatedAt(now);

    Goal saved = goalRepository.save(goal);

    scheduleReminders(userId, saved.getId(), saved.getDeadline());
    return toResponse(saved);
  }

  // ✅ Updated list() method
  public List<GoalResponse> list(String userId) {
    List<Goal> goals = goalRepository.findByUserId(userId);

    List<GoalResponse> out = new ArrayList<>();
    for (Goal g : goals) {
      out.add(toResponse(g));
    }

    out.sort(Comparator.comparing(
        r -> r.deadline,
        Comparator.nullsLast(Comparator.naturalOrder())
    ));

    return out;
  }

  public GoalResponse getById(String userId, String goalId) {
    Goal goal = goalRepository.findById(goalId)
        .orElseThrow(() -> new java.util.NoSuchElementException("Goal not found"));
    if (!goal.getUserId().equals(userId)) {
      throw new IllegalArgumentException("Goal does not belong to user");
    }
    return toResponse(goal);
  }

  public GoalResponse update(String userId, String goalId, GoalUpdateRequest request) {
    Goal goal = goalRepository.findById(goalId)
        .orElseThrow(() -> new java.util.NoSuchElementException("Goal not found"));
    if (!goal.getUserId().equals(userId)) {
      throw new IllegalArgumentException("Goal does not belong to user");
    }

    Instant oldDeadline = goal.getDeadline();

    if (request.title != null) goal.setTitle(request.title);
    if (request.targetAmount != null) goal.setTargetAmount(request.targetAmount);
    if (request.deadline != null) goal.setDeadline(request.deadline);
    goal.setUpdatedAt(Instant.now());

    Goal saved = goalRepository.save(goal);

    if (request.deadline != null && (oldDeadline == null || !oldDeadline.equals(request.deadline))) {
      reminderEventRepository.deleteByUserIdAndGoalId(userId, goalId);
      scheduleReminders(userId, goalId, saved.getDeadline());
    }
    return toResponse(saved);
  }

  public void delete(String userId, String goalId) {
    Goal goal = goalRepository.findById(goalId)
        .orElseThrow(() -> new java.util.NoSuchElementException("Goal not found"));
    if (!goal.getUserId().equals(userId)) {
      throw new IllegalArgumentException("Goal does not belong to user");
    }

    if (goal.getSavedAmount() != null && goal.getSavedAmount() > 0) {
      throw new IllegalArgumentException("Cannot delete goal with saved contributions. Remove contributions first.");
    }

    reminderEventRepository.deleteByUserIdAndGoalId(userId, goalId);
    goalRepository.delete(goal);
  }

  public GoalResponse addContribution(String userId, String goalId, ContributionRequest request) {
    TransactionCreateRequest txReq = new TransactionCreateRequest();
    txReq.type = TransactionType.SAVINGS;
    txReq.amount = request.amount;
    txReq.category = "savings";
    txReq.date = request.date != null ? request.date : Instant.now();
    txReq.goalId = goalId;

    transactionService.create(userId, txReq);

    Goal updated = goalRepository.findById(goalId)
        .orElseThrow(() -> new java.util.NoSuchElementException("Goal not found"));
    return toResponse(updated);
  }

  private void scheduleReminders(String userId, String goalId, Instant deadline) {
    if (deadline == null) return;

    reminderEventRepository.deleteByUserIdAndGoalId(userId, goalId);

    List<Instant> reminderTimes = new ArrayList<>();
    reminderTimes.add(deadline.minus(Duration.ofDays(7)));
    reminderTimes.add(deadline.minus(Duration.ofDays(1)));
    reminderTimes.add(deadline);
    Instant now = Instant.now();

    for (Instant sendAt : reminderTimes) {
      if (sendAt.isAfter(now)) {
        ReminderEvent ev = new ReminderEvent();
        ev.setUserId(userId);
        ev.setGoalId(goalId);
        ev.setSendAt(sendAt);
        ev.setStatus(ReminderEventStatus.PENDING);
        ev.setCreatedAt(now);
        reminderEventRepository.save(ev);
      }
    }
  }

  private GoalResponse toResponse(Goal goal) {
    GoalResponse resp = new GoalResponse();
    resp.id = goal.getId();
    resp.title = goal.getTitle();
    resp.targetAmount = goal.getTargetAmount();
    resp.savedAmount = goal.getSavedAmount();
    resp.deadline = goal.getDeadline();

    double target = goal.getTargetAmount() != null ? goal.getTargetAmount() : 0.0;
    double saved = goal.getSavedAmount() != null ? goal.getSavedAmount() : 0.0;
    resp.progressPercent = target > 0 ? Math.min(100.0, (saved / target) * 100.0) : 0.0;
    return resp;
  }
}
