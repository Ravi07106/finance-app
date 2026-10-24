package com.personalfinance.api.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "reminder_events")
@CompoundIndex(name = "user_send_status_idx", def = "{'userId': 1, 'sendAt': 1, 'status': 1}")
public class ReminderEvent {
  @Id
  private String id;

  @Indexed
  private String userId;

  @Indexed
  private String goalId;

  private Instant sendAt;

  @Indexed
  private ReminderEventStatus status;

  private String errorMessage;

  private Instant createdAt;

  public ReminderEvent() {}

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }

  public String getUserId() { return userId; }
  public void setUserId(String userId) { this.userId = userId; }

  public String getGoalId() { return goalId; }
  public void setGoalId(String goalId) { this.goalId = goalId; }

  public Instant getSendAt() { return sendAt; }
  public void setSendAt(Instant sendAt) { this.sendAt = sendAt; }

  public ReminderEventStatus getStatus() { return status; }
  public void setStatus(ReminderEventStatus status) { this.status = status; }

  public String getErrorMessage() { return errorMessage; }
  public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

