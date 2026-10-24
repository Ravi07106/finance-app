package com.personalfinance.api.service;

import com.personalfinance.api.model.*;
import com.personalfinance.api.repo.GoalRepository;
import com.personalfinance.api.repo.ReminderEventRepository;
import net.javacrumbs.shedlock.spring.annotation.SchedulerLock;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Component
public class ReminderScheduler {

  private final ReminderEventRepository reminderEventRepository;
  private final NotificationService notificationService;
  private final GoalRepository goalRepository;

  public ReminderScheduler(
      ReminderEventRepository reminderEventRepository,
      NotificationService notificationService,
      GoalRepository goalRepository
  ) {
    this.reminderEventRepository = reminderEventRepository;
    this.notificationService = notificationService;
    this.goalRepository = goalRepository;
  }

  @Scheduled(fixedDelayString = "${app.reminders.pollMs:60000}")
  @SchedulerLock(name = "reminderScheduler", lockAtMostFor = "PT2M", lockAtLeastFor = "PT0S")
  public void dispatchDueReminders() {
    Instant now = Instant.now();

    List<ReminderEvent> due = reminderEventRepository
        .findTop100ByStatusAndSendAtLessThanEqual(ReminderEventStatus.PENDING, now);

    if (due.isEmpty()) return;

    for (ReminderEvent event : due) {
      try {
        Goal goal = goalRepository.findById(event.getGoalId()).orElse(null);
        String title = goal != null && goal.getTitle() != null ? goal.getTitle() : "Financial goal";
        String body = "Reminder: you're approaching your goal deadline on " + (goal != null ? goal.getDeadline() : "");

        Map<String, String> data = Map.of(
            "goalId", event.getGoalId(),
            "reminderEventId", event.getId()
        );

        notificationService.sendGoalReminderToUser(event.getUserId(), "Goal Reminder", body, data);

        event.setStatus(ReminderEventStatus.SENT);
        reminderEventRepository.save(event);
      } catch (Exception ex) {
        event.setStatus(ReminderEventStatus.FAILED);
        event.setErrorMessage(ex.getMessage());
        reminderEventRepository.save(event);
      }
    }
  }
}

