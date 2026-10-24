package com.personalfinance.api.repo;

import com.personalfinance.api.model.ReminderEvent;
import com.personalfinance.api.model.ReminderEventStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.Instant;
import java.util.List;

public interface ReminderEventRepository extends MongoRepository<ReminderEvent, String> {
  List<ReminderEvent> findTop100ByStatusAndSendAtLessThanEqual(ReminderEventStatus status, Instant sendAt);

  void deleteByUserIdAndGoalId(String userId, String goalId);
}

